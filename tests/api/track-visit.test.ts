import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { PgDialect } from "drizzle-orm/pg-core";
import type { SQL } from "drizzle-orm";

const {
    mockCookieGet,
    mockUpdateSet,
    mockUpdateWhere,
    mockUpdateReturning,
} = vi.hoisted(() => ({
    mockCookieGet: vi.fn(),
    mockUpdateSet: vi.fn(),
    mockUpdateWhere: vi.fn(),
    mockUpdateReturning: vi.fn(),
}));

vi.mock("next/headers", () => ({
    cookies: vi.fn(async () => ({
        get: mockCookieGet,
    })),
}));

vi.mock("@/db", () => ({
    db: {
        update: vi.fn(() => ({
            set: mockUpdateSet.mockImplementation(() => ({
                where: mockUpdateWhere.mockImplementation(() => ({
                    returning: mockUpdateReturning,
                })),
            })),
        })),
    },
}));

import { POST } from "@/app/api/products/track-visit/route";

const pgDialect = new PgDialect();

function compileSql(expr: unknown) {
    return pgDialect.sqlToQuery(expr as SQL);
}

let ipCounter = 1;
function nextIp() {
    return `203.0.113.${ipCounter++}`;
}

function makeRequest(
    body: unknown,
    headers: Record<string, string> = {},
): NextRequest {
    const isRawString = typeof body === "string";
    return new NextRequest("https://atlash-hub.vercel.app/api/products/track-visit", {
        method: "POST",
        headers: {
            host: "atlash-hub.vercel.app",
            origin: "https://atlash-hub.vercel.app",
            "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
            "x-forwarded-for": nextIp(),
            "content-type": "application/json",
            ...headers,
        },
        body: isRawString ? body : JSON.stringify(body),
    });
}

describe("POST /api/products/track-visit", () => {
    beforeEach(() => {
        mockCookieGet.mockReset();
        mockUpdateSet.mockClear();
        mockUpdateWhere.mockClear();
        mockUpdateReturning.mockReset();

        mockCookieGet.mockReturnValue(undefined);
    });

    it("rejects cross-origin Origin and Referer headers with 403 and zero DB writes", async () => {
        const badOriginReq = makeRequest(
            { productId: 10 },
            { origin: "https://evil.example.com" },
        );
        const badOriginRes = await POST(badOriginReq);
        expect(badOriginRes.status).toBe(403);

        const badRefererReq = new NextRequest(
            "https://atlash-hub.vercel.app/api/products/track-visit",
            {
                method: "POST",
                headers: {
                    host: "atlash-hub.vercel.app",
                    referer: "https://evil.example.com/attack",
                    "user-agent": "Mozilla/5.0",
                    "x-forwarded-for": nextIp(),
                },
                body: JSON.stringify({ productId: 10 }),
            },
        );
        const badRefererRes = await POST(badRefererReq);
        expect(badRefererRes.status).toBe(403);
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });

    it("ignores bots, crawlers, and empty User-Agents without touching DB", async () => {
        for (const ua of ["", "Googlebot/2.1", "curl/8.4.0", "HeadlessChrome"]) {
            const res = await POST(
                makeRequest({ productId: 10 }, { "user-agent": ua }),
            );
            expect(res.status).toBe(200);
            expect(await res.json()).toEqual({ tracked: false });
        }
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });

    it("returns 400 on malformed JSON or invalid productId with zero DB writes", async () => {
        const badJsonRes = await POST(makeRequest("{broken-json"));
        expect(badJsonRes.status).toBe(400);

        for (const badId of [0, -1, 1.5, "10"]) {
            const res = await POST(makeRequest({ productId: badId }));
            expect(res.status).toBe(400);
        }
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });

    it("deduplicates repeat visits within the 10-minute cookie cooldown", async () => {
        mockCookieGet.mockReturnValue({
            value: `10:${Date.now() - 30_000}`,
        });

        const res = await POST(makeRequest({ productId: 10 }));

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ tracked: false });
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });

    it("allows tracking again once the 10-minute cookie cooldown has expired", async () => {
        mockCookieGet.mockReturnValue({
            value: `10:${Date.now() - 11 * 60 * 1000}`,
        });
        mockUpdateReturning.mockResolvedValueOnce([{ id: 10 }]);

        const res = await POST(makeRequest({ productId: 10 }));

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ tracked: true });
        expect(mockUpdateSet).toHaveBeenCalledTimes(1);
    });

    it("enforces status = 'approved', preserves updatedAt, and skips setting cookie for unapproved tools", async () => {
        mockUpdateReturning.mockResolvedValueOnce([]);

        const unapprovedRes = await POST(makeRequest({ productId: 99 }));
        expect(unapprovedRes.status).toBe(200);
        expect(await unapprovedRes.json()).toEqual({ tracked: false });
        expect(unapprovedRes.cookies.get("atlash_visited")).toBeUndefined();

        const compiledWhere = compileSql(mockUpdateWhere.mock.calls[0]?.[0]);
        expect(compiledWhere.sql).toContain('"products"."id" =');
        expect(compiledWhere.sql).toContain('"products"."status" =');
        expect(compiledWhere.params).toEqual([99, "approved"]);

        const setPayload = mockUpdateSet.mock.calls[0]?.[0];
        const updatedAtSql = compileSql(setPayload.updatedAt);
        expect(updatedAtSql.sql).toBe('"products"."updated_at"');
    });

    it("sets HttpOnly SameSite=Lax cooldown cookie on a valid tracked visit", async () => {
        mockUpdateReturning.mockResolvedValueOnce([{ id: 42 }]);

        const res = await POST(makeRequest({ productId: 42 }));

        expect(res.status).toBe(200);
        expect(await res.json()).toEqual({ tracked: true });

        const cookie = res.cookies.get("atlash_visited");
        expect(cookie).toBeDefined();
        expect(cookie?.value).toMatch(/^42:\d+$/);
        expect(cookie?.httpOnly).toBe(true);
        expect(cookie?.sameSite).toBe("lax");
    });

    it("blocks IP burst traffic past 30 requests/minute with zero DB calls", async () => {
        const burstIp = "198.51.100.77";
        mockUpdateReturning.mockResolvedValue([{ id: 10 }]);

        for (let i = 0; i < 30; i++) {
            const res = await POST(
                makeRequest({ productId: 10 }, { "x-forwarded-for": burstIp }),
            );
            expect(await res.json()).toEqual({ tracked: true });
        }

        mockUpdateSet.mockClear();
        const blockedRes = await POST(
            makeRequest({ productId: 10 }, { "x-forwarded-for": burstIp }),
        );
        expect(blockedRes.status).toBe(200);
        expect(await blockedRes.json()).toEqual({ tracked: false });
        expect(mockUpdateSet).not.toHaveBeenCalled();
    });
});
