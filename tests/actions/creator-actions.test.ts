import { beforeEach, describe, expect, it, vi } from "vitest";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";

const {
    mockGetCurrentSession,
    mockRevalidatePath,
    mockSendAdminResubmissionAlert,
    mockSelectLimit,
    mockSelectWhere,
    mockUpdateSet,
    mockUpdateWhere,
    mockUpdateReturning,
    mockDeleteWhere,
    mockDeleteReturning,
    pendingAfterCallbacks,
    mockAfter,
} = vi.hoisted(() => {
    const pendingAfterCallbacks: Array<() => Promise<void> | void> = [];

    return {
        mockGetCurrentSession: vi.fn(),
        mockRevalidatePath: vi.fn(),
        mockSendAdminResubmissionAlert: vi.fn(),
        mockSelectLimit: vi.fn(),
        mockSelectWhere: vi.fn(),
        mockUpdateSet: vi.fn(),
        mockUpdateWhere: vi.fn(),
        mockUpdateReturning: vi.fn(),
        mockDeleteWhere: vi.fn(),
        mockDeleteReturning: vi.fn(),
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
}));

vi.mock("@/lib/email/admin-notification", () => ({
    sendAdminResubmissionAlert: mockSendAdminResubmissionAlert,
}));

vi.mock("@/db", () => ({
    db: {
        select: vi.fn(() => ({
            from: vi.fn(() => ({
                where: mockSelectWhere.mockImplementation(() => ({
                    limit: mockSelectLimit,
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
            where: mockDeleteWhere.mockImplementation(() => ({
                returning: mockDeleteReturning,
            })),
        })),
    },
}));

import {
    resubmitProductAction,
    updateCreatorProductAction,
    withdrawProductAction,
} from "@/lib/creator/creator-actions";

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

const validInput = {
    name: "Atlash CLI",
    websiteUrl: "atlash.dev",
    tagline: "Zero-config developer tool launcher",
    tags: "CLI, DevTools, cli",
    description:
        "A fast developer utility for discovering and launching CLI workflows.",
};

describe("creator actions (IDOR, immutability, CAS & negative paths)", () => {
    beforeEach(() => {
        pendingAfterCallbacks.length = 0;

        mockGetCurrentSession.mockReset();
        mockRevalidatePath.mockReset();
        mockSendAdminResubmissionAlert.mockReset();
        mockSelectLimit.mockReset();
        mockSelectWhere.mockClear();
        mockUpdateSet.mockClear();
        mockUpdateWhere.mockClear();
        mockUpdateReturning.mockReset();
        mockDeleteWhere.mockClear();
        mockDeleteReturning.mockReset();

        mockGetCurrentSession.mockResolvedValue({
            user: { id: "creator-a", email: "a@example.com", name: "Creator A" },
        });
    });

    describe("authentication & input validation barriers", () => {
        it("blocks unauthenticated callers across all 3 actions with zero DB writes or emails", async () => {
            mockGetCurrentSession.mockResolvedValue(null);

            const updateRes = await updateCreatorProductAction(1, validInput);
            const resubmitRes = await resubmitProductAction(1, validInput);
            const withdrawRes = await withdrawProductAction(1);

            expect(updateRes.success).toBe(false);
            expect(resubmitRes.success).toBe(false);
            expect(withdrawRes.success).toBe(false);

            expect(mockUpdateSet).not.toHaveBeenCalled();
            expect(mockSelectWhere).not.toHaveBeenCalled();
            expect(mockDeleteWhere).not.toHaveBeenCalled();
            expect(mockRevalidatePath).not.toHaveBeenCalled();
            expect(mockAfter).not.toHaveBeenCalled();
        });

        it("rejects invalid product IDs and unsafe/malformed payloads before touching DB", async () => {
            const badIdRes = await updateCreatorProductAction(-5, validInput);
            const badTagsRes = await updateCreatorProductAction(1, {
                ...validInput,
                tags: " , , ",
            });
            const badUrlRes = await resubmitProductAction(1, {
                ...validInput,
                websiteUrl: "javascript:alert(1)",
            });

            expect(badIdRes.success).toBe(false);
            expect(badTagsRes.success).toBe(false);
            expect(badUrlRes.success).toBe(false);

            expect(mockUpdateSet).not.toHaveBeenCalled();
            expect(mockAfter).not.toHaveBeenCalled();
        });
    });

    describe("updateCreatorProductAction (strict pending-only edit & IDOR)", () => {
        it("compiles SQL WHERE with id, session userId, and status = 'pending', and prevents mass assignment", async () => {
            mockUpdateReturning.mockResolvedValueOnce([
                { id: 10, slug: "atlash-cli" },
            ]);

            const res = await updateCreatorProductAction(10, validInput);

            expect(res.success).toBe(true);
            expect(res.requiresReview).toBe(true);

            // Verify mass-assignment protection: slug/status/voteCount/visitCount/userId are absent
            const setPayload = mockUpdateSet.mock.calls[0]?.[0];
            expect(setPayload).toEqual({
                name: "Atlash CLI",
                websiteUrl: "https://atlash.dev",
                tagline: "Zero-config developer tool launcher",
                description: validInput.description,
                tags: ["cli", "devtools"],
                updatedAt: expect.any(Date),
            });
            expect(setPayload).not.toHaveProperty("slug");
            expect(setPayload).not.toHaveProperty("status");
            expect(setPayload).not.toHaveProperty("voteCount");
            expect(setPayload).not.toHaveProperty("userId");

            // Verify real compiled SQL enforces ownership + pending-only immutability
            const compiled = compileWhere(mockUpdateWhere.mock.calls[0]?.[0]);
            expect(compiled.sql).toContain('"products"."id" =');
            expect(compiled.sql).toContain('"products"."user_id" =');
            expect(compiled.sql).toContain('"products"."status" =');
            expect(compiled.params).toEqual([10, "creator-a", "pending"]);

            expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
            expect(mockRevalidatePath).not.toHaveBeenCalledWith("/");
        });

        it("blocks User B from editing User A's product (IDOR) and blocks editing approved/rejected listings", async () => {
            mockGetCurrentSession.mockResolvedValueOnce({
                user: { id: "attacker-b", email: "b@example.com" },
            });
            // Simulates 0 rows matched by WHERE user_id = 'attacker-b' AND status = 'pending'
            mockUpdateReturning.mockResolvedValueOnce([]);

            const res = await updateCreatorProductAction(10, validInput);

            expect(res.success).toBe(false);
            expect(res.message).toContain("Only pending submissions");

            const compiled = compileWhere(mockUpdateWhere.mock.calls[0]?.[0]);
            expect(compiled.params).toEqual([10, "attacker-b", "pending"]);
            expect(mockRevalidatePath).not.toHaveBeenCalled();
            expect(mockAfter).not.toHaveBeenCalled();
        });
    });

    describe("resubmitProductAction (rejected -> pending CAS & admin alert)", () => {
        it("transitions rejected -> pending atomically, clears moderationReason/approvedAt, and emails admins via after()", async () => {
            mockUpdateReturning.mockResolvedValueOnce([
                {
                    id: 10,
                    name: "Atlash CLI",
                    slug: "atlash-cli",
                    tagline: validInput.tagline,
                    submittedBy: "Creator A",
                    websiteUrl: "https://atlash.dev",
                },
            ]);

            const res = await resubmitProductAction(10, validInput);

            expect(res.success).toBe(true);
            const setPayload = mockUpdateSet.mock.calls[0]?.[0];
            expect(setPayload).toEqual(
                expect.objectContaining({
                    status: "pending",
                    approvedAt: null,
                    moderationReason: null,
                }),
            );
            expect(setPayload).not.toHaveProperty("slug");
            expect(setPayload).not.toHaveProperty("createAt");

            const compiled = compileWhere(mockUpdateWhere.mock.calls[0]?.[0]);
            expect(compiled.params).toEqual([10, "creator-a", "rejected"]);

            await flushAfterCallbacks();
            expect(mockSendAdminResubmissionAlert).toHaveBeenCalledTimes(1);
            expect(mockSendAdminResubmissionAlert).toHaveBeenCalledWith(
                expect.objectContaining({
                    productName: "Atlash CLI",
                    slug: "atlash-cli",
                    websiteUrl: "https://atlash.dev",
                }),
            );
        });

        it("sends at most 1 admin alert on concurrent double-resubmit (0-row CAS guard)", async () => {
            mockUpdateReturning
                .mockResolvedValueOnce([
                    {
                        id: 10,
                        name: "Atlash CLI",
                        slug: "atlash-cli",
                        tagline: validInput.tagline,
                        submittedBy: "Creator A",
                        websiteUrl: "https://atlash.dev",
                    },
                ])
                .mockResolvedValueOnce([]);

            const [first, second] = await Promise.all([
                resubmitProductAction(10, validInput),
                resubmitProductAction(10, validInput),
            ]);

            expect(first.success).toBe(true);
            expect(second.success).toBe(false);

            await flushAfterCallbacks();
            expect(mockSendAdminResubmissionAlert).toHaveBeenCalledTimes(1);
        });
    });

    describe("withdrawProductAction (IDOR, rejected block & cache purge)", () => {
        it("rejects deleting another user's tool without revealing existence or executing DELETE", async () => {
            mockGetCurrentSession.mockResolvedValueOnce({
                user: { id: "attacker-b", email: "b@example.com" },
            });
            mockSelectLimit.mockResolvedValueOnce([]);

            const res = await withdrawProductAction(10);

            expect(res.success).toBe(false);
            expect(res.message).toBe("Tool not found or already deleted.");

            const selectCompiled = compileWhere(
                mockSelectWhere.mock.calls[0]?.[0],
            );
            expect(selectCompiled.params).toEqual([10, "attacker-b"]);
            expect(mockDeleteWhere).not.toHaveBeenCalled();
            expect(mockRevalidatePath).not.toHaveBeenCalled();
        });

        it("blocks deleting rejected tools so 24h rate-limit rows cannot be wiped", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: 10, status: "rejected" },
            ]);

            const res = await withdrawProductAction(10);

            expect(res.success).toBe(false);
            expect(res.message).toContain("Declined tools cannot be deleted");
            expect(mockDeleteWhere).not.toHaveBeenCalled();
            expect(mockRevalidatePath).not.toHaveBeenCalled();
        });

        it("enforces id, userId, and status IN ('pending', 'approved') in DELETE SQL (TOCTOU protection)", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: 10, status: "pending" },
            ]);
            // Simulates race where admin rejected the item right before DELETE executed
            mockDeleteReturning.mockResolvedValueOnce([]);

            const res = await withdrawProductAction(10);

            expect(res.success).toBe(false);
            const deleteCompiled = compileWhere(
                mockDeleteWhere.mock.calls[0]?.[0],
            );
            expect(deleteCompiled.sql).toContain('"products"."id" =');
            expect(deleteCompiled.sql).toContain('"products"."user_id" =');
            expect(deleteCompiled.sql).toContain('"products"."status" in');
            expect(deleteCompiled.params).toEqual([
                10,
                "creator-a",
                "pending",
                "approved",
            ]);
            expect(mockRevalidatePath).not.toHaveBeenCalled();
        });

        it("purges all public routes when deleting an approved (Live) tool", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: 10, status: "approved" },
            ]);
            mockDeleteReturning.mockResolvedValueOnce([
                {
                    id: 10,
                    name: "Atlash CLI",
                    slug: "atlash-cli",
                    status: "approved",
                },
            ]);

            const res = await withdrawProductAction(10);

            expect(res.success).toBe(true);
            expect(mockRevalidatePath).toHaveBeenCalledWith(
                "/products/atlash-cli",
            );
            expect(mockRevalidatePath).toHaveBeenCalledWith("/explore");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/dashboard");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
        });
    });
});
