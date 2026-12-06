import { InferInsertModel, InferSelectModel } from "drizzle-orm";
import { products, productVotes } from "@/db/schema";

/**
 * Existing Form State contract preserved for useActionState / form controllers
 */
export type FormState = {
    timestamp: unknown;
    success: boolean;
    errors?: Record<string, string[]>;
    message: string;
};

/**
 * Core Database Model Types
 */
export type ProductType = InferSelectModel<typeof products>;
export type NewProductType = InferInsertModel<typeof products>;

export type ProductVoteType = InferSelectModel<typeof productVotes>;
export type NewProductVoteType = InferInsertModel<typeof productVotes>;

/**
 * Admin Moderation & Dashboard Contracts
 */
export type AdminQueueTab = "pending" | "history";

export interface AdminStats {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    thisMonth: number;
}

/**
 * Keyset Pagination Token
 * Composed of ISO timestamp and numeric ID to guarantee deterministic ordering
 * even when multiple submissions share the exact same timestamp.
 */
export interface KeysetCursor {
    createAt: string;
    id: number;
}

export interface PaginatedResponse<T> {
    items: T[];
    nextCursor: string | null;
    hasMore: boolean;
}

/**
 * Moderation Action Contracts
 */
export type ModerationAction = "approve" | "decline" | "delete";

export interface ModerationPreset {
    id: string;
    label: string;
    reason: string;
}
