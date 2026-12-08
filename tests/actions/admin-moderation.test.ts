import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    mockVerifyAdmin,
    mockIsAdmin,
    mockRevalidatePath,
    mockSelectLimit,
    mockUpdateSet,
    mockUpdateReturning,
    mockDeleteReturning,
    mockSendApprovedEmail,
    mockSendDeclinedEmail,
    mockSendDeletedEmail,
    pendingAfterCallbacks,
    mockAfter,
} = vi.hoisted(() => {
    const pendingAfterCallbacks: Array<() => Promise<void> | void> = [];

    return {
        mockVerifyAdmin: vi.fn(),
        mockIsAdmin: vi.fn(),
        mockRevalidatePath: vi.fn(),
        mockSelectLimit: vi.fn(),
        mockUpdateSet: vi.fn(),
        mockUpdateReturning: vi.fn(),
        mockDeleteReturning: vi.fn(),
        mockSendApprovedEmail: vi.fn(),
        mockSendDeclinedEmail: vi.fn(),
        mockSendDeletedEmail: vi.fn(),
        pendingAfterCallbacks,
        mockAfter: vi.fn((cb: () => Promise<void> | void) => {
            pendingAfterCallbacks.push(cb);
        }),
    };
});

vi.mock("@/lib/admin/verify-admin", () => ({
    verifyAdmin: mockVerifyAdmin,
}));

vi.mock("@/lib/admin/admin-config", () => ({
    isAdmin: mockIsAdmin,
}));

vi.mock("next/cache", () => ({
    revalidatePath: mockRevalidatePath,
}));

vi.mock("next/server", () => ({
    after: mockAfter,
}));

vi.mock("@/lib/email/creator-notification", () => ({
    sendCreatorApprovedEmail: mockSendApprovedEmail,
    sendCreatorDeclinedEmail: mockSendDeclinedEmail,
    sendCreatorDeletedEmail: mockSendDeletedEmail,
}));

vi.mock("@/db", () => ({
    db: {
        select: vi.fn(() => ({
            from: vi.fn(() => ({
                where: vi.fn(() => ({
                    limit: mockSelectLimit,
                })),
            })),
        })),
        update: vi.fn(() => ({
            set: mockUpdateSet.mockImplementation(() => ({
                where: vi.fn(() => ({
                    returning: mockUpdateReturning,
                })),
            })),
        })),
        delete: vi.fn(() => ({
            where: vi.fn(() => ({
                returning: mockDeleteReturning,
            })),
        })),
    },
}));

import {
    approveProductAction,
    deleteProductAction,
    rejectProductAction,
} from "@/lib/admin/admin-actions";

async function flushAfterCallbacks() {
    while (pendingAfterCallbacks.length > 0) {
        const cb = pendingAfterCallbacks.shift();
        if (cb) await cb();
    }
}

describe("admin moderation actions (RBAC, CAS concurrency, and after() emails)", () => {
    beforeEach(() => {
        pendingAfterCallbacks.length = 0;

        mockVerifyAdmin.mockReset();
        mockIsAdmin.mockReset();
        mockSelectLimit.mockReset();
        mockUpdateSet.mockClear();
        mockUpdateReturning.mockReset();
        mockDeleteReturning.mockReset();
        mockSendApprovedEmail.mockReset();
        mockSendDeclinedEmail.mockReset();
        mockSendDeletedEmail.mockReset();

        // Default authenticated admin session + DB record
        mockVerifyAdmin.mockResolvedValue({
            user: { id: "admin-1", email: "admin@atlash.dev" },
        });
        mockIsAdmin.mockImplementation(
            (email?: string | null) => email === "admin@atlash.dev",
        );
    });

    describe("RBAC authorization barriers", () => {
        it("preserves verifyAdmin redirects (never swallowed by try/catch) and performs zero DB writes", async () => {
            const redirectErr = new Error("NEXT_REDIRECT");
            mockVerifyAdmin.mockRejectedValueOnce(redirectErr);

            await expect(approveProductAction(1)).rejects.toThrow("NEXT_REDIRECT");
            expect(mockUpdateSet).not.toHaveBeenCalled();
            expect(mockAfter).not.toHaveBeenCalled();
        });

        it("blocks callers whose direct PostgreSQL user record fails isAdmin() (stale cookie defense)", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "user-2", email: "demoted@example.com" },
            ]);

            await expect(rejectProductAction(1, "Broken demo URL")).rejects.toThrow(
                "Unauthorized: Direct database check failed.",
            );
            expect(mockUpdateSet).not.toHaveBeenCalled();
            expect(mockSendDeclinedEmail).not.toHaveBeenCalled();
        });

        it("blocks callers when no DB user record exists", async () => {
            mockSelectLimit.mockResolvedValueOnce([]);

            await expect(deleteProductAction(1, "Spam listing")).rejects.toThrow(
                "Unauthorized: Direct database check failed.",
            );
            expect(mockDeleteReturning).not.toHaveBeenCalled();
            expect(mockSendDeletedEmail).not.toHaveBeenCalled();
        });
    });

    describe("approveProductAction (CAS & notifications)", () => {
        it("approves atomically, purges all affected caches, and dispatches creator email via after()", async () => {
            mockSelectLimit
                .mockResolvedValueOnce([
                    { id: "admin-1", email: "admin@atlash.dev" },
                ])
                .mockResolvedValueOnce([
                    { email: "maker@example.com", name: "Maker One" },
                ]);

            mockUpdateReturning.mockResolvedValueOnce([
                {
                    id: 10,
                    name: "Atlash CLI",
                    slug: "atlash-cli",
                    userId: "maker-1",
                    submittedBy: "Maker",
                },
            ]);

            const res = await approveProductAction(10);

            expect(res.success).toBe(true);
            expect(mockUpdateSet).toHaveBeenCalledWith({
                status: "approved",
                approvedAt: expect.any(Date),
                moderationReason: null,
            });
            expect(mockRevalidatePath).toHaveBeenCalledWith(
                "/products/atlash-cli",
            );
            expect(mockRevalidatePath).toHaveBeenCalledWith("/explore");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");

            expect(mockAfter).toHaveBeenCalledTimes(1);
            await flushAfterCallbacks();
            expect(mockSendApprovedEmail).toHaveBeenCalledTimes(1);
            expect(mockSendApprovedEmail).toHaveBeenCalledWith(
                expect.objectContaining({
                    creatorEmail: "maker@example.com",
                    creatorName: "Maker One",
                    productName: "Atlash CLI",
                    productSlug: "atlash-cli",
                }),
            );
        });

        it("prevents duplicate emails on concurrent double-approve (0-row CAS conflict)", async () => {
            mockSelectLimit
                .mockResolvedValueOnce([
                    { id: "admin-1", email: "admin@atlash.dev" },
                ])
                .mockResolvedValueOnce([
                    { id: "admin-1", email: "admin@atlash.dev" },
                ])
                .mockResolvedValueOnce([
                    { email: "maker@example.com", name: "Maker One" },
                ]);

            // First call wins the CAS WHERE status != 'approved'; second call matches 0 rows
            mockUpdateReturning
                .mockResolvedValueOnce([
                    {
                        id: 10,
                        name: "Atlash CLI",
                        slug: "atlash-cli",
                        userId: "maker-1",
                        submittedBy: "Maker",
                    },
                ])
                .mockResolvedValueOnce([]);

            const [first, second] = await Promise.all([
                approveProductAction(10),
                approveProductAction(10),
            ]);

            expect(first.success).toBe(true);
            expect(second.success).toBe(false);
            expect(second.message).toContain("already approved");
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");

            await flushAfterCallbacks();
            expect(mockSendApprovedEmail).toHaveBeenCalledTimes(1);
        });

        it("completes approval cleanly without scheduling email when product.userId is null", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "admin-1", email: "admin@atlash.dev" },
            ]);
            mockUpdateReturning.mockResolvedValueOnce([
                {
                    id: 11,
                    name: "Legacy Tool",
                    slug: "legacy-tool",
                    userId: null,
                    submittedBy: "Anonymous",
                },
            ]);

            const res = await approveProductAction(11);

            expect(res.success).toBe(true);
            expect(mockAfter).not.toHaveBeenCalled();
            expect(mockSendApprovedEmail).not.toHaveBeenCalled();
        });
    });

    describe("rejectProductAction (state cleanup, validation & CAS)", () => {
        it("rejects empty or too-short moderation reasons before touching DB", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "admin-1", email: "admin@atlash.dev" },
            ]);

            const res = await rejectProductAction(10, "  ab  ");

            expect(res.success).toBe(false);
            expect(mockUpdateSet).not.toHaveBeenCalled();
            expect(mockSendDeclinedEmail).not.toHaveBeenCalled();
        });

        it("clears approvedAt to null, stores trimmed moderationReason, and notifies creator", async () => {
            mockSelectLimit
                .mockResolvedValueOnce([
                    { id: "admin-1", email: "admin@atlash.dev" },
                ])
                .mockResolvedValueOnce([
                    { email: "maker@example.com", name: "Maker One" },
                ]);

            mockUpdateReturning.mockResolvedValueOnce([
                {
                    id: 10,
                    name: "Atlash CLI",
                    slug: "atlash-cli",
                    userId: "maker-1",
                    submittedBy: "Maker",
                },
            ]);

            const res = await rejectProductAction(10, "  Broken demo URL  ");

            expect(res.success).toBe(true);
            expect(mockUpdateSet).toHaveBeenCalledWith({
                status: "rejected",
                approvedAt: null,
                moderationReason: "Broken demo URL",
            });
            expect(mockRevalidatePath).toHaveBeenCalledWith(
                "/products/atlash-cli",
            );

            await flushAfterCallbacks();
            expect(mockSendDeclinedEmail).toHaveBeenCalledTimes(1);
            expect(mockSendDeclinedEmail).toHaveBeenCalledWith(
                expect.objectContaining({
                    reason: "Broken demo URL",
                    productSlug: "atlash-cli",
                }),
            );
        });

        it("handles 0-row CAS conflict on concurrent decline without sending duplicate emails", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "admin-1", email: "admin@atlash.dev" },
            ]);
            mockUpdateReturning.mockResolvedValueOnce([]);

            const res = await rejectProductAction(10, "Duplicate submission");

            expect(res.success).toBe(false);
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
            expect(mockAfter).not.toHaveBeenCalled();
            expect(mockSendDeclinedEmail).not.toHaveBeenCalled();
        });
    });

    describe("deleteProductAction (validation, CAS & email)", () => {
        it("validates reason before calling db.delete", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "admin-1", email: "admin@atlash.dev" },
            ]);

            const res = await deleteProductAction(10, "   ");

            expect(res.success).toBe(false);
            expect(mockDeleteReturning).not.toHaveBeenCalled();
        });

        it("deletes atomically, purges caches, and sends removal email via after()", async () => {
            mockSelectLimit
                .mockResolvedValueOnce([
                    { id: "admin-1", email: "admin@atlash.dev" },
                ])
                .mockResolvedValueOnce([
                    { email: "maker@example.com", name: "Maker One" },
                ]);

            mockDeleteReturning.mockResolvedValueOnce([
                {
                    id: 10,
                    name: "Spam Tool",
                    slug: "spam-tool",
                    userId: "maker-1",
                    submittedBy: "Maker",
                },
            ]);

            const res = await deleteProductAction(10, "Malware / Phishing");

            expect(res.success).toBe(true);
            expect(mockRevalidatePath).toHaveBeenCalledWith(
                "/products/spam-tool",
            );
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");

            await flushAfterCallbacks();
            expect(mockSendDeletedEmail).toHaveBeenCalledTimes(1);
            expect(mockSendDeletedEmail).toHaveBeenCalledWith(
                expect.objectContaining({
                    creatorEmail: "maker@example.com",
                    reason: "Malware / Phishing",
                }),
            );
        });

        it("skips email and refreshes /admin when product was already deleted", async () => {
            mockSelectLimit.mockResolvedValueOnce([
                { id: "admin-1", email: "admin@atlash.dev" },
            ]);
            mockDeleteReturning.mockResolvedValueOnce([]);

            const res = await deleteProductAction(10, "Author removal request");

            expect(res.success).toBe(false);
            expect(mockRevalidatePath).toHaveBeenCalledWith("/admin");
            expect(mockAfter).not.toHaveBeenCalled();
        });
    });
});
