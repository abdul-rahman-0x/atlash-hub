const DUMMY_ORIGIN = "https://atlash.local";

/**
 * Prevents open-redirect attacks by permitting only relative internal paths
 * and blocking protocol-relative (//), backslash (/\), external URLs, and /sign-in loops.
 */
export function getSafeCallbackUrl(raw: string | null | undefined): string {
    if (!raw) return "/";
    const trimmed = raw.trim();

    if (
        !trimmed.startsWith("/") ||
        trimmed.startsWith("//") ||
        trimmed.startsWith("/\\")
    ) {
        return "/";
    }

    try {
        const parsed = new URL(trimmed, DUMMY_ORIGIN);
        if (parsed.origin !== DUMMY_ORIGIN) {
            return "/";
        }

        const safePath = `${parsed.pathname}${parsed.search}${parsed.hash}`;
        if (safePath === "/sign-in" || safePath.startsWith("/sign-in?")) {
            return "/";
        }

        return safePath;
    } catch {
        return "/";
    }
}

/**
 * Strictly validates that an external URL is a valid http:// or https:// URL
 * with a non-empty hostname (blocking javascript:, data:, ftp:, etc.).
 */
export function isSafeHttpUrl(url: string | null | undefined): url is string {
    if (!url) return false;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) return false;

    try {
        const parsed = new URL(trimmed);
        return (
            (parsed.protocol === "http:" || parsed.protocol === "https:") &&
            Boolean(parsed.hostname)
        );
    } catch {
        return false;
    }
}

/**
 * Normalizes user-entered website URLs by prepending https:// when no protocol
 * is specified, while preserving explicit non-http schemes (e.g. javascript:, ftp:)
 * so Zod/isSafeHttpUrl validation rejects them cleanly.
 */
export function sanitizeUrl(url: string): string {
    const trimmed = url.trim();
    if (!trimmed) return "";

    if (/^https?:\/\//i.test(trimmed)) {
        return trimmed;
    }

    // Preserve explicit non-http schemes (e.g. javascript:, data:, ftp:) without turning them into https://...
    // Still allows host:port like localhost:3000 by requiring a non-digit after ":"
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:(?!\d)/.test(trimmed)) {
        return trimmed;
    }

    return `https://${trimmed}`;
}
