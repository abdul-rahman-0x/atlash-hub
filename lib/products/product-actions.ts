"use server";

import crypto from "node:crypto";
import { db } from "@/db";
import { products, productVotes } from "@/db/schema";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getCurrentSession } from "@/lib/auth-session";
import { FormState } from "@/types";
import { and, eq, gte, sql } from "drizzle-orm";
import { sendAdminNewSubmissionEmail } from "@/lib/email/admin-notification";
import {
    ProductFormSchema,
    ProductIdSchema,
    parseProductTags,
    slugify,
} from "@/lib/products/product-validations";

async function generateUniqueSlug(name: string): Promise<string> {
    const baseSlug = slugify(name);
    let slug = baseSlug;

    for (let counter = 0; counter < 5; counter++) {
        const existing = await db
            .select({ id: products.id })
            .from(products)
            .where(eq(products.slug, slug))
            .limit(1);

        if (existing.length === 0) {
            return slug;
        }

        const shortId = crypto.randomBytes(2).toString("hex");
        slug = `${baseSlug}-${shortId}`;
    }

    return `${baseSlug}-${crypto.randomBytes(4).toString("hex")}`;
}

export async function addProductAction(
    prevState: FormState,
    formData: FormData,
): Promise<FormState> {
    const session = await getCurrentSession();

    if (!session?.user?.id) {
        return {
            success: false,
            message: "Unauthenticated. Please log in to submit a product.",
            errors: {
                auth: ["Unauthenticated"],
            },
            timestamp: Date.now(),
        };
    }

    const name = String(formData.get("name") ?? "");
    const websiteUrl = String(formData.get("websiteUrl") ?? "");
    const tagline = String(formData.get("tagline") ?? "");
    const tagsRaw = String(formData.get("tags") ?? "");
    const description = String(formData.get("description") ?? "");

    const result = ProductFormSchema.safeParse({
        name,
        websiteUrl,
        tagline,
        tags: tagsRaw,
        description,
    });

    if (!result.success) {
        return {
            success: false,
            message: "Please correct the validation errors in the form.",
            errors: result.error.flatten().fieldErrors,
            timestamp: Date.now(),
        };
    }

    try {
        // Rate-Limit Guard: Max 3 submissions per rolling 24 hours per user
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
        const [recentSubmissions] = await db
            .select({ count: sql<number>`count(*)` })
            .from(products)
            .where(
                and(
                    eq(products.userId, session.user.id),
                    gte(products.createAt, oneDayAgo),
                ),
            );

        if (Number(recentSubmissions?.count ?? 0) >= 3) {
            return {
                success: false,
                message:
                    "Daily submission limit reached. You can submit up to 3 products every 24 hours.",
                errors: {
                    rateLimit: ["Daily submission limit reached (max 3/day)."],
                },
                timestamp: Date.now(),
            };
        }

        const uniqueSlug = await generateUniqueSlug(result.data.name);
        const cleanTags = parseProductTags(result.data.tags);

        const [insertedProduct] = await db
            .insert(products)
            .values({
                name: result.data.name,
                slug: uniqueSlug,
                tagline: result.data.tagline,
                description: result.data.description,
                websiteUrl: result.data.websiteUrl,
                tags: cleanTags,
                userId: session.user.id,
                submittedBy: session.user.name || "Anonymous",
                status: "pending",
            })
            .returning();

        revalidatePath("/");
        revalidatePath("/explore");
        revalidatePath("/submit");
        revalidatePath("/dashboard");
        revalidatePath("/admin");

        const idempotencyKey = `atlash-admin-new-${insertedProduct.id}-${Date.now()}`;

        // Non-blocking side effect: executes immediately after HTTP response is returned
        after(async () => {
            await sendAdminNewSubmissionEmail({
                productName: insertedProduct.name,
                tagline: insertedProduct.tagline ?? "",
                slug: insertedProduct.slug,
                submittedBy: insertedProduct.submittedBy ?? "Anonymous",
                websiteUrl: insertedProduct.websiteUrl ?? "",
                idempotencyKey,
            });
        });

        return {
            success: true,
            message: "Product submitted successfully!",
            errors: undefined,
            timestamp: Date.now(),
        };
    } catch (err) {
        console.error("Database submission crash:", err);

        return {
            success: false,
            message: "An unexpected database error occurred. Please try again.",
            errors: undefined,
            timestamp: Date.now(),
        };
    }
}

export async function upvoteProductAction(
    productId: number,
): Promise<FormState> {
    const session = await getCurrentSession();

    if (!session?.user?.id) {
        return {
            success: false,
            message: "You must be logged in to upvote a project.",
            errors: {
                auth: ["Unauthenticated"],
            },
            timestamp: Date.now(),
        };
    }

    const parsedProductId = ProductIdSchema.safeParse(productId);

    if (!parsedProductId.success) {
        return {
            success: false,
            message: "Invalid product.",
            errors: {
                productId: ["Invalid product ID."],
            },
            timestamp: Date.now(),
        };
    }

    let insertedVoteId: number | null = null;

    try {
        // 1. Verify product exists and is approved (live)
        const [product] = await db
            .select({
                id: products.id,
                slug: products.slug,
            })
            .from(products)
            .where(
                and(
                    eq(products.id, parsedProductId.data),
                    eq(products.status, "approved"),
                ),
            )
            .limit(1);

        if (!product) {
            return {
                success: false,
                message: "Product not found or not available for voting.",
                errors: {
                    productId: ["Product not found."],
                },
                timestamp: Date.now(),
            };
        }

        // 2. Atomic single-vote insert (unique index prevents duplicates under concurrency)
        const insertedVote = await db
            .insert(productVotes)
            .values({
                productId: parsedProductId.data,
                userId: session.user.id,
            })
            .onConflictDoNothing({
                target: [productVotes.productId, productVotes.userId],
            })
            .returning({
                id: productVotes.id,
            });

        if (insertedVote.length === 0) {
            return {
                success: false,
                message: "You have already upvoted this project.",
                errors: {
                    vote: ["Already voted"],
                },
                timestamp: Date.now(),
            };
        }

        insertedVoteId = insertedVote[0].id;

        // 3. Increment voteCount only if still approved; preserve editorial updatedAt
        const updatedProduct = await db
            .update(products)
            .set({
                voteCount: sql`${products.voteCount} + 1`,
                updatedAt: sql`${products.updatedAt}`,
            })
            .where(
                and(
                    eq(products.id, parsedProductId.data),
                    eq(products.status, "approved"),
                ),
            )
            .returning({ id: products.id });

        // TOCTOU protection: roll back vote if product was unapproved/deleted mid-request
        if (updatedProduct.length === 0) {
            await db
                .delete(productVotes)
                .where(eq(productVotes.id, insertedVoteId));

            return {
                success: false,
                message: "Product not found or not available for voting.",
                errors: {
                    productId: ["Product not found."],
                },
                timestamp: Date.now(),
            };
        }

        revalidatePath("/");
        revalidatePath("/explore");
        revalidatePath(`/products/${product.slug}`);
        revalidatePath("/dashboard");

        return {
            success: true,
            message: "Upvote registered!",
            errors: undefined,
            timestamp: Date.now(),
        };
    } catch (err) {
        if (insertedVoteId !== null) {
            await db
                .delete(productVotes)
                .where(eq(productVotes.id, insertedVoteId))
                .catch((cleanupErr) =>
                    console.error("Vote rollback cleanup failed:", cleanupErr),
                );
        }

        console.error("Upvote action crash:", err);

        return {
            success: false,
            message: "Unable to record your vote right now. Please try again.",
            errors: undefined,
            timestamp: Date.now(),
        };
    }
}
