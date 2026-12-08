import { cache } from "react";
import { db } from "@/db";
import { products, productVotes } from "@/db/schema";
import { and, desc, eq, getTableColumns, sql } from "drizzle-orm";
import {
    CreatorDashboardStats,
    DashboardTab,
    ProductType,
    UpvotedProductType,
} from "@/types";

/**
 * Computes creator-specific summary metrics in two indexed parallel queries.
 * Deduplicated per-request via React cache() (never cross-user cached).
 */
export const getCreatorDashboardStats = cache(
    async (userId: string): Promise<CreatorDashboardStats> => {
        // 1. Single-pass aggregation on creator's own products using (userId, createAt) index
        const [rawProductStats] = await db
            .select({
                total: sql<number>`count(*)::int`,
                approved: sql<number>`count(*) filter (where ${products.status} = 'approved')::int`,
                pending: sql<number>`count(*) filter (where ${products.status} = 'pending')::int`,
                rejected: sql<number>`count(*) filter (where ${products.status} = 'rejected')::int`,
                totalVotesReceived: sql<number>`coalesce(sum(${products.voteCount}), 0)::int`,
                totalVisitsReceived: sql<number>`coalesce(sum(${products.visitCount}), 0)::int`,
            })
            .from(products)
            .where(eq(products.userId, userId));

        // 2. Count of live approved tools this user has upvoted using (product_votes.user_id) index
        const [rawUpvotedStats] = await db
            .select({
                upvoted: sql<number>`count(*)::int`,
            })
            .from(productVotes)
            .innerJoin(products, eq(productVotes.productId, products.id))
            .where(
                and(
                    eq(productVotes.userId, userId),
                    eq(products.status, "approved"),
                ),
            );


        return {
            total: rawProductStats?.total ?? 0,
            approved: rawProductStats?.approved ?? 0,
            pending: rawProductStats?.pending ?? 0,
            rejected: rawProductStats?.rejected ?? 0,
            upvoted: rawUpvotedStats?.upvoted ?? 0,
            totalVotesReceived: rawProductStats?.totalVotesReceived ?? 0,
            totalVisitsReceived: rawProductStats?.totalVisitsReceived ?? 0,
        };
    },
);

/**
 * Fetches creator's submissions or upvoted tools based on the active dashboard tab.
 */
export const getCreatorProducts = cache(
    async (
        userId: string,
        tab: DashboardTab = "all",
    ): Promise<(ProductType | UpvotedProductType)[]> => {
        // TAB 5: Upvoted Tools (Community feed joined on productVotes)
        if (tab === "upvoted") {
            const upvotedRows = await db
                .select({
                    ...getTableColumns(products),
                    votedAt: productVotes.createdAt,
                    hasVoted: sql<boolean>`true`,
                })
                .from(productVotes)
                .innerJoin(products, eq(productVotes.productId, products.id))
                .where(
                    and(
                        eq(productVotes.userId, userId),
                        eq(products.status, "approved"), // Enforce public visibility strictly
                    ),
                )
                .orderBy(desc(productVotes.createdAt), desc(products.id));

            return upvotedRows;
        }

        // TABS 1–4: Creator's Own Submissions (All, Live, Pending, Declined)
        const statusCondition =
            tab === "approved"
                ? eq(products.status, "approved")
                : tab === "pending"
                    ? eq(products.status, "pending")
                    : tab === "rejected"
                        ? eq(products.status, "rejected")
                        : undefined;

        const whereClause = statusCondition
            ? and(eq(products.userId, userId), statusCondition)
            : eq(products.userId, userId);

        const rows = await db
            .select({
                ...getTableColumns(products),
                hasVoted: sql<boolean>`
                    CASE
                        WHEN ${productVotes.id} IS NOT NULL THEN true
                        ELSE false
                    END
                `,
            })
            .from(products)
            .leftJoin(
                productVotes,
                and(
                    eq(productVotes.productId, products.id),
                    eq(productVotes.userId, userId),
                ),
            )
            .where(whereClause)
            .orderBy(desc(products.createAt), desc(products.id));

        return rows;
    },
);
