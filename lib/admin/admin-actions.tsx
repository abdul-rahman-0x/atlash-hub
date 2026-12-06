"use server";

import { db } from "@/db";
import { products, user } from "@/db/schema";
import { verifyAdmin } from "./verify-admin";
import { isAdmin } from "./admin-config";
import { AdminStats, ProductType } from "@/types";
import { and, desc, eq, lt, ne, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import {
    sendCreatorApprovedEmail,
    sendCreatorDeclinedEmail,
    sendCreatorDeletedEmail,
} from "@/lib/email/creator-notification";

const DEFAULT_PAGE_SIZE = 20;

const ProductIdSchema = z.number().int().positive("Invalid product ID.");
const ModerationReasonSchema = z
    .string()
    .trim()
    .min(3, "Moderation reason must be at least 3 characters.")
    .max(300, "Moderation reason must be at most 300 characters.");

export interface GetAdminDashboardParams {
    tab?: "pending" | "history";
    cursor?: string;
    limit?: number;
}

export interface AdminDashboardData {
    stats: AdminStats;
    items: ProductType[];
    nextCursor: string | null;
    hasMore: boolean;
}

function encodeCursor(date: Date, id: number): string {
    return Buffer.from(JSON.stringify({ createAt: date.toISOString(), id })).toString("base64url");
}

function decodeCursor(cursor?: string): { createAt: Date; id: number } | null {
    if (!cursor) return null;
    try {
        const raw = Buffer.from(cursor, "base64url").toString("utf-8");
        const parsed = JSON.parse(raw);
        if (parsed.createAt && typeof parsed.id === "number") {
            return { createAt: new Date(parsed.createAt), id: parsed.id };
        }
        return null;
    } catch {
        return null;
    }
}

/**
 * Re-verifies Better Auth session and queries PostgreSQL directly.
 * Throws outside of try/catch so Next.js redirects are preserved.
 */
async function verifyAdminSessionAndRole() {
    const session = await verifyAdmin();

    if (!session?.user?.id) {
        throw new Error("Unauthorized: Invalid session.");
    }

    const [dbUser] = await db
        .select({ id: user.id, email: user.email })
        .from(user)
        .where(eq(user.id, session.user.id))
        .limit(1);

    if (!dbUser || !isAdmin(dbUser.email)) {
        throw new Error("Unauthorized: Direct database check failed.");
    }

    return dbUser;
}

export async function getAdminDashboardData({
    tab = "pending",
    cursor,
    limit = DEFAULT_PAGE_SIZE,
}: GetAdminDashboardParams = {}): Promise<AdminDashboardData> {
    await verifyAdminSessionAndRole();

    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));

    const [rawStats] = await db
        .select({
            total: sql<number>`count(*)::int`,
            pending: sql<number>`count(*) filter (where ${products.status} = 'pending')::int`,
            approved: sql<number>`count(*) filter (where ${products.status} = 'approved')::int`,
            rejected: sql<number>`count(*) filter (where ${products.status} = 'rejected')::int`,
            thisMonth: sql<number>`count(*) filter (where ${products.createAt} >= ${startOfMonth.toISOString()})::int`,
        })
        .from(products);

    const stats: AdminStats = {
        total: rawStats?.total ?? 0,
        pending: rawStats?.pending ?? 0,
        approved: rawStats?.approved ?? 0,
        rejected: rawStats?.rejected ?? 0,
        thisMonth: rawStats?.thisMonth ?? 0,
    };

    const tabCondition = tab === "pending"
        ? eq(products.status, "pending")
        : ne(products.status, "pending");

    const decoded = decodeCursor(cursor);
    const cursorCondition = decoded
        ? or(
            lt(products.createAt, decoded.createAt),
            and(
                eq(products.createAt, decoded.createAt),
                lt(products.id, decoded.id),
            ),
        )
        : undefined;

    const whereClause = cursorCondition
        ? and(tabCondition, cursorCondition)
        : tabCondition;

    const rows = await db
        .select()
        .from(products)
        .where(whereClause)
        .orderBy(desc(products.createAt), desc(products.id))
        .limit(limit + 1);

    const hasMore = rows.length > limit;
    const items = hasMore ? rows.slice(0, limit) : rows;

    const lastItem = items[items.length - 1];
    const nextCursor = (hasMore && lastItem)
        ? encodeCursor(lastItem.createAt ?? new Date(), lastItem.id)
        : null;

    return {
        stats,
        items,
        nextCursor,
        hasMore,
    };
}

/**
 * Approve a pending product submission using atomic CAS
 */
export const approveProductAction = async (productId: ProductType["id"]) => {
    // 1. RBAC check outside try/catch
    await verifyAdminSessionAndRole();

    const idValidation = ProductIdSchema.safeParse(productId);
    if (!idValidation.success) {
        return { success: false, message: "Invalid product ID." };
    }

    try {
        // 2. Atomic Compare-And-Swap (CAS) Update
        const updatedRows = await db
            .update(products)
            .set({
                status: "approved",
                approvedAt: new Date(),
                moderationReason: null,
            })
            .where(and(eq(products.id, productId), ne(products.status, "approved")))
            .returning({
                id: products.id,
                name: products.name,
                slug: products.slug,
                userId: products.userId,
                submittedBy: products.submittedBy,
            });

        // 3. TOCTOU Guard: Refresh queue if item was already processed
        if (updatedRows.length === 0) {
            revalidatePath("/admin");
            return {
                success: false,
                message: "Product was already approved or does not exist in queue.",
            };
        }

        const product = updatedRows[0];

        // 4. Exact Public Path Revalidation
        revalidatePath(`/products/${product.slug}`);
        revalidatePath("/explore");
        revalidatePath("/");
        revalidatePath("/admin");

        // 5. Resolve creator snapshot prior to after()
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://atlash-hub.vercel.app";
        const idempotencyKey = `atlash-mod-approved-${product.id}-${Date.now()}`;

        let creatorEmail: string | null = null;
        let creatorName = product.submittedBy || "Builder";

        if (product.userId) {
            const [creator] = await db
                .select({ email: user.email, name: user.name })
                .from(user)
                .where(eq(user.id, product.userId))
                .limit(1);

            if (creator?.email) {
                creatorEmail = creator.email;
                if (creator.name) creatorName = creator.name;
            }
        }

        if (creatorEmail) {
            after(async () => {
                await sendCreatorApprovedEmail({
                    creatorEmail: creatorEmail!,
                    creatorName,
                    productName: product.name,
                    productSlug: product.slug,
                    appUrl,
                    idempotencyKey,
                });
            });
        }

        return {
            success: true,
            message: "Product approved and published successfully.",
        };
    } catch (error) {
        console.error("[APPROVE_PRODUCT_ERROR]", error);
        return {
            success: false,
            message: "Failed to approve product.",
        };
    }
};

/**
 * Decline a pending product submission with required moderation feedback
 */
export const rejectProductAction = async (productId: ProductType["id"], reason: string) => {
    // 1. RBAC check outside try/catch
    await verifyAdminSessionAndRole();

    const idValidation = ProductIdSchema.safeParse(productId);
    if (!idValidation.success) {
        return { success: false, message: "Invalid product ID." };
    }

    const reasonValidation = ModerationReasonSchema.safeParse(reason);
    if (!reasonValidation.success) {
        return {
            success: false,
            message: reasonValidation.error.issues[0]?.message || "Invalid reason.",
        };
    }

    const sanitizedReason = reasonValidation.data;

    try {
        // 2. Atomic CAS with approvedAt: null cleanup and moderationReason persistence
        const updatedRows = await db
            .update(products)
            .set({
                status: "rejected",
                approvedAt: null,
                moderationReason: sanitizedReason,
            })
            .where(and(eq(products.id, productId), ne(products.status, "rejected")))
            .returning({
                id: products.id,
                name: products.name,
                slug: products.slug,
                userId: products.userId,
                submittedBy: products.submittedBy,
            });

        if (updatedRows.length === 0) {
            revalidatePath("/admin");
            return {
                success: false,
                message: "Product was already declined or does not exist in queue.",
            };
        }

        const product = updatedRows[0];

        // 3. Exact Public Path Revalidation
        revalidatePath(`/products/${product.slug}`);
        revalidatePath("/explore");
        revalidatePath("/");
        revalidatePath("/admin");

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://atlash-hub.vercel.app";
        const idempotencyKey = `atlash-mod-declined-${product.id}-${Date.now()}`;

        let creatorEmail: string | null = null;
        let creatorName = product.submittedBy || "Builder";

        if (product.userId) {
            const [creator] = await db
                .select({ email: user.email, name: user.name })
                .from(user)
                .where(eq(user.id, product.userId))
                .limit(1);

            if (creator?.email) {
                creatorEmail = creator.email;
                if (creator.name) creatorName = creator.name;
            }
        }

        if (creatorEmail) {
            after(async () => {
                await sendCreatorDeclinedEmail({
                    creatorEmail: creatorEmail!,
                    creatorName,
                    productName: product.name,
                    productSlug: product.slug,
                    reason: sanitizedReason,
                    appUrl,
                    idempotencyKey,
                });
            });
        }

        return {
            success: true,
            message: "Product declined and feedback sent to creator.",
        };
    } catch (error) {
        console.error("[REJECT_PRODUCT_ERROR]", error);
        return {
            success: false,
            message: "Failed to decline product.",
        };
    }
};

/**
 * Permanently delete a product with required reason
 */
export const deleteProductAction = async (productId: number, reason: string) => {
    // 1. RBAC check outside try/catch
    await verifyAdminSessionAndRole();

    const idValidation = ProductIdSchema.safeParse(productId);
    if (!idValidation.success) {
        return { success: false, message: "Invalid product ID." };
    }

    const reasonValidation = ModerationReasonSchema.safeParse(reason);
    if (!reasonValidation.success) {
        return {
            success: false,
            message: reasonValidation.error.issues[0]?.message || "Invalid reason.",
        };
    }

    const sanitizedReason = reasonValidation.data;

    try {
        // 2. Atomic DELETE with RETURNING to capture snapshot
        const deletedRows = await db
            .delete(products)
            .where(eq(products.id, productId))
            .returning({
                id: products.id,
                name: products.name,
                slug: products.slug,
                userId: products.userId,
                submittedBy: products.submittedBy,
            });

        if (deletedRows.length === 0) {
            revalidatePath("/admin");
            return {
                success: false,
                message: "Product was already deleted or not found.",
            };
        }

        const product = deletedRows[0];

        // 3. Exact Public Path Revalidation
        revalidatePath(`/products/${product.slug}`);
        revalidatePath("/explore");
        revalidatePath("/");
        revalidatePath("/admin");

        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://atlash-hub.vercel.app";
        const idempotencyKey = `atlash-mod-deleted-${product.id}-${Date.now()}`;

        let creatorEmail: string | null = null;
        let creatorName = product.submittedBy || "Builder";

        if (product.userId) {
            const [creator] = await db
                .select({ email: user.email, name: user.name })
                .from(user)
                .where(eq(user.id, product.userId))
                .limit(1);

            if (creator?.email) {
                creatorEmail = creator.email;
                if (creator.name) creatorName = creator.name;
            }
        }

        if (creatorEmail) {
            after(async () => {
                await sendCreatorDeletedEmail({
                    creatorEmail: creatorEmail!,
                    creatorName,
                    productName: product.name,
                    productSlug: product.slug,
                    reason: sanitizedReason,
                    appUrl,
                    idempotencyKey,
                });
            });
        }

        return {
            success: true,
            message: "Product permanently deleted and cache purged.",
        };
    } catch (error) {
        console.error("[DELETE_PRODUCT_ERROR]", error);
        return {
            success: false,
            message: "Failed to delete product.",
        };
    }
};
