import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { z } from "zod";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { products } from "@/db/schema";

const TrackVisitSchema = z.object({
    productId: z.number().int().positive(),
});

const VISIT_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes per product per visitor
const IP_WINDOW_MS = 60_000;
const MAX_IP_MAP_ENTRIES = 1000;
const COOKIE_NAME = "atlash_visited";
const BOT_UA_REGEX =
    /bot|crawler|spider|slurp|bingpreview|facebookexternalhit|headless|curl|wget|python-requests/i;

// Lightweight per-instance burst limiter (max 30 tracked visits / min per IP)
const ipBurstMap = new Map<string, { count: number; resetAt: number }>();

function pruneExpiredIpEntries(now: number) {
    for (const [key, entry] of ipBurstMap.entries()) {
        if (now > entry.resetAt) {
            ipBurstMap.delete(key);
        }
    }
    if (ipBurstMap.size >= MAX_IP_MAP_ENTRIES) {
        ipBurstMap.clear();
    }
}

function isIpRateLimited(ip: string): boolean {
    const now = Date.now();
    const entry = ipBurstMap.get(ip);

    if (!entry || now > entry.resetAt) {
        if (ipBurstMap.size >= MAX_IP_MAP_ENTRIES) {
            pruneExpiredIpEntries(now);
        }
        ipBurstMap.set(ip, { count: 1, resetAt: now + IP_WINDOW_MS });
        return false;
    }

    if (entry.count >= 30) {
        return true;
    }

    entry.count += 1;
    return false;
}

function parseVisitedCookie(raw: string | undefined): Map<number, number> {
    const map = new Map<number, number>();
    if (!raw) return map;

    const now = Date.now();
    for (const pair of raw.split(",")) {
        const [idStr, tsStr] = pair.split(":");
        const id = Number(idStr);
        const ts = Number(tsStr);
        if (
            Number.isInteger(id) &&
            id > 0 &&
            Number.isFinite(ts) &&
            ts <= now + 60_000 &&
            now - ts < VISIT_COOLDOWN_MS
        ) {
            map.set(id, ts);
        }
    }
    return map;
}

function serializeVisitedCookie(map: Map<number, number>): string {
    return Array.from(map.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 20)
        .map(([id, ts]) => `${id}:${ts}`)
        .join(",");
}

export async function POST(request: NextRequest) {
    // 1. Same-origin check against Origin and Referer when present
    const host = request.headers.get("host");
    const origin = request.headers.get("origin");
    const referer = request.headers.get("referer");

    if (origin && host) {
        try {
            if (new URL(origin).host !== host) {
                return NextResponse.json({ tracked: false }, { status: 403 });
            }
        } catch {
            return NextResponse.json({ tracked: false }, { status: 400 });
        }
    } else if (referer && host) {
        try {
            if (new URL(referer).host !== host) {
                return NextResponse.json({ tracked: false }, { status: 403 });
            }
        } catch {
            return NextResponse.json({ tracked: false }, { status: 400 });
        }
    }

    // 2. Ignore missing or obvious bot/crawler User-Agents
    const userAgent = request.headers.get("user-agent") ?? "";
    if (!userAgent || BOT_UA_REGEX.test(userAgent)) {
        return NextResponse.json({ tracked: false }, { status: 200 });
    }

    // 3. Parse JSON payload safely
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const parsed = TrackVisitSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ tracked: false }, { status: 400 });
    }

    const { productId } = parsed.data;

    // 4. Per-IP burst protection
    const ip =
        request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
        request.headers.get("x-real-ip")?.trim() ||
        request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
        "unknown";

    if (isIpRateLimited(ip)) {
        return NextResponse.json({ tracked: false }, { status: 200 });
    }

    // 5. Per-product 10-minute cookie cooldown
    const cookieStore = await cookies();
    const visitedMap = parseVisitedCookie(cookieStore.get(COOKIE_NAME)?.value);
    if (visitedMap.has(productId)) {
        return NextResponse.json({ tracked: false }, { status: 200 });
    }

    try {
        // Increment only for live approved tools, and preserve editorial updatedAt
        const updated = await db
            .update(products)
            .set({
                visitCount: sql`${products.visitCount} + 1`,
                updatedAt: sql`${products.updatedAt}`,
            })
            .where(
                and(
                    eq(products.id, productId),
                    eq(products.status, "approved"),
                ),
            )
            .returning({ id: products.id });

        if (updated.length === 0) {
            return NextResponse.json({ tracked: false }, { status: 200 });
        }

        visitedMap.set(productId, Date.now());
        const response = NextResponse.json({ tracked: true }, { status: 200 });
        response.cookies.set(COOKIE_NAME, serializeVisitedCookie(visitedMap), {
            httpOnly: true,
            sameSite: "lax",
            secure: process.env.NODE_ENV === "production",
            path: "/",
            maxAge: Math.floor(VISIT_COOLDOWN_MS / 1000),
        });

        return response;
    } catch (error) {
        console.error("[TRACK_VISIT_ERROR]", error);
        return NextResponse.json({ tracked: false }, { status: 500 });
    }
}
