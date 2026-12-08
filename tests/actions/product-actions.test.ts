import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";

const {
    mockGetCurrentSession,
    mockRevalidatePath,
    mockSendAdminNewSubmissionEmail,
    mockSelectWhereRows,
    mockSelectLimit,
    mockSelectWhere,
    mockInsertValues,
    mockInsertOnConflictDoNothing,
    mockInsertReturning,
    mockUpdateSet,
    mockUpdateWhere,
    mockUpdateReturning,
    mockDeleteWhere,
    pendingAfterCallbacks,
    mockAfter,
} = vi.hoisted(() => {
    const pendingAfterCallbacks: Array<() => Promise<void> | void> = [];

    return {
        mockGetCurrentSession: vi.fn(),
        mockRevalidatePath: vi.fn(),
        mockSendAdminNewSubmissionEmail: vi.fn(),
        mockSelectWhereRows: vi.fn(),
        mockSelectLimit: vi.fn(),
        mockSelectWhere: vi.fn(),
        mockInsertValues: vi.fn(),
        mockInsertOnConflictDoNothing: vi.fn(),
        mockInsertReturning: vi.fn(),
        mockUpdateSet: vi.fn(),
        mockUpdateWhere: vi.fn(),
        mockUpdateReturning: vi.fn(),
        mockDeleteWhere: vi.fn(),
        pendingAfterCallbacks,
        mockAfter: vi.fn((cb: () => Promise<void> | void) => {
            pendingAfterCallbacks.push(cb);
        }),
    };
});

vi.mock("@/lib/auth-session", () => ({
    getCurrentSession: mockGetCurrentSession,
}));

vi.mock("next/cache", () => ({
    revalidatePath: mockRevalidatePath,
}));

vi.mock("next/server", () => ({
    after: mockAfter,
    connection: vi.fn(),
}));

vi.mock("@/lib/email/admin-notification", () => ({
    sendAdminNewSubmissionEmail: mockSendAdminNewSubmissionEmail,
}));

vi.mock("@/db", () => ({
    db: {
        select: vi.fn(() => ({
            from: vi.fn(() => {
                const createWhereChain = () => ({
                    limit: mockSelectLimit,
                    orderBy: vi.fn(() => ({
                        limit: mockSelectLimit,
                    })),
                    then: (
                        onFulfilled?: (v: unknown) => unknown,
                        onRejected?: (e: unknown) => unknown,
                    ) =>
                        Promise.resolve(mockSelectWhereRows()).then(
                            onFulfilled,
                            onRejected,
                        ),
                });

                return {
                    where: mockSelectWhere.mockImplementation(createWhereChain),
                    leftJoin: vi.fn(() => ({
                        where: mockSelectWhere.mockImplementation(createWhereChain),
                    })),
                };
            }),
        })),
        insert: vi.fn(() => ({
            values: mockInsertValues.mockImplementation(() => ({
                returning: mockInsertReturning,
                onConflictDoNothing:
                    mockInsertOnConflictDoNothing.mockImplementation(() => ({
                        returning: mockInsertReturning,
                    })),
            })),
        })),
        update: vi.fn(() => ({
            set: mockUpdateSet.mockImplementation(() => ({
                where: mockUpdateWhere.mockImplementation(() => ({
                    returning: mockUpdateReturning,
                })),
            })),
        })),
        delete: vi.fn(() => ({
            where: mockDeleteWhere,
        })),
    },
}));

import {
    addProductAction,
    upvoteProductAction,
} from "@/lib/products/product-actions";
import {
    getApprovedProductsPage,
    getProductBySlug,
} from "@/lib/products/product-select";
import type { FormState } from "@/types";

const pgDialect = new PgDialect();

function compileWhere(whereArg: unknown) {
    return pgDialect.sqlToQuery(whereArg as SQL);
}

async function flushAfterCallbacks() {
    while (pendingAfterCallbacks.length > 0) {
        const cb = pendingAfterCallbacks.shift();
        if (cb) await cb();
    }
}

const initialFormState: FormState = {
    timestamp: 0,
    success: false,
    message: "",
};

function makeFormData(fields: Record<string, string>): FormData {
    const fd = new FormData();
    for (const [k, v] of Object.entries(fields)) {
        fd.set(k, v);
    }
    return fd;
}

const validFormFields = {
    name: "Atlash CLI",
    websiteUrl: "atlash.dev",
    tagline: "Zero-config developer tool launcher",
    tags: "CLI, DevTools, cli",
    description:
        "A fast developer utility for discovering, benchmarking, and launching CLI workflows.",
};

describe("addProductAction (auth, rate limit, slug collisions, mass-assignment)", () => {
    beforeEach(() => {
        pendingAfterCallbacks.length = 0;

        mockGetCurrentSession.mockReset();
        mockRevalidatePath.mockReset();
        mockSendAdminNewSubmissionEmail.mockReset();
        mockSelectWhereRows.mockReset();
        mockSelectLimit.mockReset();
        mockSelectWhere.mockClear();
        mockInsertValues.mockClear();
        mockInsertReturning.mockReset();
        mockUpdateSet.mockClear();
        mockUpdateWhere.mockClear();
        mockUpdateReturning.mockReset();
        mockDeleteWhere.mockReset();

        mockGetCurrentSession.mockResolvedValue({
            user: { id: "user-1", name: "Builder One", email: "b@example.com" },
        });
    });

    it("rejects unauthenticated submissions before querying or inserting", async () => {
        mockGetCurrentSession.mockResolvedValueOnce(null);

        const res = await addProductAction(
            initialFormState,
            makeFormData(validFormFields),
        );

        expect(res.success).toBe(false);
        expect(res.errors?.auth).toEqual(["Unauthenticated"]);
        expect(mockSelectWhere).not.toHaveBeenCalled();
        expect(mockInsertValues).not.toHaveBeenCalled();
        expect(mockAfter).not.toHaveBeenCalled();
    });

    it("enforces the 24-hour rolling rate limit (3/day) and stops before slug generation or insert", async () => {
        mockSelectWhereRows.mockResolvedValueOnce([{ count: 3 }]);

        const res = await addProductAction(
            initialFormState,
            makeFormData(validFormFields),
        );

        expect(res.success).toBe(false);
        expect(res.errors?.rateLimit).toBeDefined();

        const rateLimitWhere = compileWhere(mockSelectWhere.mock.calls[0]?.[0]);
        expect(rateLimitWhere.sql).toContain('"products"."user_id" =');
        expect(rateLimitWhere.sql).toContain('"products"."create_at" >=');
        expect(rateLimitWhere.params[0]).toBe("user-1");

        expect(mockInsertValues).not.toHaveBeenCalled();
        expect(mockAfter).not.toHaveBeenCalled();
    });

    it("resolves slug collisions, forces status='pending' against tampered FormData, and sends admin email via after()", async () => {
        // Rate limit query: 1 recent submission
        mockSelectWhereRows.mockResolvedValueOnce([{ count: 1 }]);
        // Slug collision on first check ("atlash-cli"), clear on second check ("atlash-cli-xxxx")
        mockSelectLimit
            .mockResolvedValueOnce([{ id: 99 }])
            .mockResolvedValueOnce([]);

        mockInsertReturning.mockResolvedValueOnce([
            {
                id: 50,
                name: "Atlash CLI",
                slug: "atlash-cli-abcd",
                tagline: validFormFields.tagline,
                submittedBy: "Builder One",
                websiteUrl: "https://atlash.dev",
            },
        ]);

        // Attempt mass-assignment via tampered FormData fields
        const tamperedFd = makeFormData({
            ...validFormFields,
            status: "approved",
            voteCount: "9999",
            userId: "someone-else",
        });

        const res = await addProductAction(initialFormState, tamperedFd);

        expect(res.success).toBe(true);
        const insertedPayload = mockInsertValues.mock.calls[0]?.[0];
        expect(insertedPayload).toEqual(
            expect.objectContaining({
                name: "Atlash CLI",
                websiteUrl: "https://atlash.dev",
                tags: ["cli", "devtools"],
                userId: "user-1",
                status: "pending",
            }),
        );
        expect(insertedPayload.slug).toMatch(/^atlash-cli-[a-f0-9]{4}$/);
        expect(insertedPayload).not.toHaveProperty("voteCount");

        expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
        expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");

        await flushAfterCallbacks();
        expect(mockSendAdminNewSubmissionEmail).toHaveBeenCalledTimes(1);
    });
});

describe("upvoteProductAction (approved-only, duplicate guard, TOCTOU & rollback)", () => {
    beforeEach(() => {
        mockGetCurrentSession.mockReset();
        mockRevalidatePath.mockReset();
        mockSelectLimit.mockReset();
        mockSelectWhere.mockClear();
        mockInsertValues.mockClear();
        mockInsertOnConflictDoNothing.mockClear();
        mockInsertReturning.mockReset();
        mockUpdateSet.mockClear();
        mockUpdateWhere.mockClear();
        mockUpdateReturning.mockReset();
        mockDeleteWhere.mockReset();

        mockGetCurrentSession.mockResolvedValue({
            user: { id: "voter-1", name: "Voter" },
        });
    });

    it("rejects unauthenticated callers and invalid IDs with zero DB calls", async () => {
        mockGetCurrentSession.mockResolvedValueOnce(null);
        const authRes = await upvoteProductAction(1);
        expect(authRes.success).toBe(false);
        expect(authRes.errors?.auth).toEqual(["Unauthenticated"]);

        const idRes = await upvoteProductAction(0);
        expect(idRes.success).toBe(false);
        expect(mockSelectWhere).not.toHaveBeenCalled();
        expect(mockInsertValues).not.toHaveBeenCalled();
    });

    it("blocks upvoting pending or rejected products (compiled SQL enforces status = 'approved')", async () => {
        // Simulates pending/rejected product returning 0 rows from WHERE id = $1 AND status = 'approved'
        mockSelectLimit.mockResolvedValueOnce([]);

        const res = await upvoteProductAction(15);

        expect(res.success).toBe(false);
        expect(res.message).toContain("not available for voting");

        const selectWhere = compileWhere(mockSelectWhere.mock.calls[0]?.[0]);
        expect(selectWhere.sql).toContain('"products"."id" =');
        expect(selectWhere.sql).toContain('"products"."status" =');
        expect(selectWhere.params).toEqual([15, "approved"]);

        expect(mockInsertValues).not.toHaveBeenCalled();
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });

    it("does NOT increment voteCount on duplicate/conflict votes (0-row onConflictDoNothing)", async () => {
        mockSelectLimit.mockResolvedValueOnce([
            { id: 15, slug: "atlash-cli" },
        ]);
        mockInsertReturning.mockResolvedValueOnce([]);

        const res = await upvoteProductAction(15);

        expect(res.success).toBe(false);
        expect(res.errors?.vote).toEqual(["Already voted"]);
        expect(mockUpdateSet).not.toHaveBeenCalled();
        expect(mockRevalidatePath).not.toHaveBeenCalled();
    });

    it("rolls back the inserted vote row if voteCount UPDATE throws", async () => {
        mockSelectLimit.mockResolvedValueOnce([
            { id: 15, slug: "atlash-cli" },
        ]);
        mockInsertReturning.mockResolvedValueOnce([{ id: 777 }]);
        mockUpdateReturning.mockRejectedValueOnce(
            new Error("Transient Neon HTTP timeout"),
        );
        mockDeleteWhere.mockResolvedValueOnce([]);

        const res = await upvoteProductAction(15);

        expect(res.success).toBe(false);
        expect(mockDeleteWhere).toHaveBeenCalledTimes(1);
        const rollbackWhere = compileWhere(mockDeleteWhere.mock.calls[0]?.[0]);
        expect(rollbackWhere.sql).toContain('"product_votes"."id" =');
        expect(rollbackWhere.params).toEqual([777]);
        expect(mockRevalidatePath).not.toHaveBeenCalled();
    });

    it("rolls back the inserted vote row if product is unapproved mid-request (0-row UPDATE TOCTOU)", async () => {
        mockSelectLimit.mockResolvedValueOnce([
            { id: 15, slug: "atlash-cli" },
        ]);
        mockInsertReturning.mockResolvedValueOnce([{ id: 778 }]);
        mockUpdateReturning.mockResolvedValueOnce([]);
        mockDeleteWhere.mockResolvedValueOnce([]);

        const res = await upvoteProductAction(15);

        expect(res.success).toBe(false);
        expect(mockDeleteWhere).toHaveBeenCalledTimes(1);
        const rollbackWhere = compileWhere(mockDeleteWhere.mock.calls[0]?.[0]);
        expect(rollbackWhere.params).toEqual([778]);
        expect(mockRevalidatePath).not.toHaveBeenCalled();
    });

    it("registers vote, increments voteCount, and revalidates slug/home/explore/dashboard", async () => {
        mockSelectLimit.mockResolvedValueOnce([
            { id: 15, slug: "atlash-cli" },
        ]);
        mockInsertReturning.mockResolvedValueOnce([{ id: 779 }]);
        mockUpdateReturning.mockResolvedValueOnce([{ id: 15 }]);

        const res = await upvoteProductAction(15);

        expect(res.success).toBe(true);
        expect(mockDeleteWhere).not.toHaveBeenCalled();
        expect(mockRevalidatePath).toHaveBeenCalledWith("/");
        expect(mockRevalidatePath).toHaveBeenCalledWith("/explore");
        expect(mockRevalidatePath).toHaveBeenCalledWith("/products/atlash-cli");
        expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");
    });
});

describe("product-select visibility & cursor isolation", () => {
    beforeEach(() => {
        mockSelectLimit.mockReset();
        mockSelectWhere.mockClear();
    });

    it("enforces status = 'approved' in getProductBySlug SQL", async () => {
        mockSelectLimit.mockResolvedValueOnce([]);

        const result = await getProductBySlug("secret-pending-tool");

        expect(result).toBeNull();
        const compiled = compileWhere(mockSelectWhere.mock.calls[0]?.[0]);
        expect(compiled.sql).toContain('"products"."slug" =');
        expect(compiled.sql).toContain('"products"."status" =');
        expect(compiled.params).toEqual(["secret-pending-tool", "approved"]);
    });

    it("throws on malformed latest cursor date and enforces status = 'approved' on explore pagination", async () => {
        mockSelectLimit.mockResolvedValueOnce([
            { id: 30, voteCount: 50, createAt: new Date(), hasVoted: false },
            { id: 29, voteCount: 40, createAt: new Date(), hasVoted: false },
            { id: 28, voteCount: 30, createAt: new Date(), hasVoted: false },
        ]);

        const page = await getApprovedProductsPage({
            limit: 2,
            cursor: null,
            search: "",
            sortBy: "trending",
            userId: null,
        });

        expect(page.hasMore).toBe(true);
        expect(page.products).toHaveLength(2);
        expect(page.nextCursor).toBeTruthy();

        const compiled = compileWhere(mockSelectWhere.mock.calls[0]?.[0]);
        expect(compiled.sql).toContain('"products"."status" =');
        expect(compiled.params).toContain("approved");

        const badCursor = Buffer.from(
            JSON.stringify({ sortBy: "latest", createAt: "not-a-date", id: 5 }),
        ).toString("base64url");

        await expect(
            getApprovedProductsPage({
                limit: 2,
                cursor: badCursor,
                search: "",
                sortBy: "latest",
                userId: null,
            }),
        ).rejects.toThrow("Invalid pagination cursor.");
    });
});
