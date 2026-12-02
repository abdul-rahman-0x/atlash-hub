"use server";

import { db } from "@/db";
import { products } from "@/db/schema";
import { verifyAdmin } from "./verify-admin";
import { AdminStats, ProductType } from "@/types";
import { and, desc, eq, lt, ne, or, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";

const DEFAULT_PAGE_SIZE = 20;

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

/**
 * Encodes timestamp and numeric ID into a URL-safe opaque cursor token.
 */
function encodeCursor(date: Date, id: number): string {
    return Buffer.from(JSON.stringify({ createAt: date.toISOString(), id })).toString("base64url");
}

/**
 * Safely decodes and validates cursor payload. Returns null if invalid or tampered.
 */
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
 * Fetches dashboard summary counts and a paginated batch of submissions.
 * Protected by verifyAdmin() to prevent unauthorized queue extraction.
 */
export async function getAdminDashboardData({
    tab = "pending",
    cursor,
    limit = DEFAULT_PAGE_SIZE,
}: GetAdminDashboardParams = {}): Promise<AdminDashboardData> {
    await verifyAdmin();

    // 1. Calculate UTC boundary for current calendar month metric
    const now = new Date();
    const startOfMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));

    // 2. High-speed single-pass metrics query using Postgres FILTER clause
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

    // 3. Tab filtration: Pending vs History (approved or rejected)
    const tabCondition = tab === "pending"
        ? eq(products.status, "pending")
        : ne(products.status, "pending");

    // 4. Keyset Cursor condition for DESC ordering:
    // Next batch must have createAt < cursorDate, or exact match with smaller id as tie-breaker.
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

    // 5. Fetch (limit + 1) to determine whether another page exists without an extra COUNT() query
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
 * Approve a pending product submission.
 */
export const approveProductAction = async (productId: ProductType["id"]) => {
    try {
        await verifyAdmin();

        await db
            .update(products)
            .set({
                status: "approved",
                approvedAt: new Date(),
            })
            .where(eq(products.id, productId));

        revalidatePath("/");
        revalidatePath("/admin");

        return {
            success: true,
            message: "Product approved successfully.",
        };
    } catch (error) {
        console.error(error);

        return {
            success: false,
            message: "Failed to approve product.",
        };
    }
};

/**
 * Reject a pending product submission.
 */
export const rejectProductAction = async (productId: ProductType["id"]) => {
    try {
        await verifyAdmin();

        await db
            .update(products)
            .set({
                status: "rejected",
            })
            .where(eq(products.id, productId));

        revalidatePath("/admin");

        return {
            success: true,
            message: "Product rejected successfully.",
        };
    } catch (error) {
        console.error(error);

        return {
            success: false,
            message: "Failed to reject product.",
        };
    }
};

/**
 * Permanently delete a product.
 *
 * Reserved for spam, malicious submissions,
 * or content that violates platform guidelines.
 */
export const deleteProductAction = async (productId: number) => {
    try {
        await verifyAdmin();

        await db.delete(products).where(eq(products.id, productId));

        revalidatePath("/");
        revalidatePath("/admin");

        return {
            success: true,
            message: "Product deleted successfully.",
        };
    } catch (error) {
        console.error(error);

        return {
            success: false,
            message: "Failed to delete product.",
        };
    }
};
