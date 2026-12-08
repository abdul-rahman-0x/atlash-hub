import { describe, expect, it } from "vitest";
import {
    getSafeCallbackUrl,
    isSafeHttpUrl,
    sanitizeUrl,
} from "@/lib/security/url";

describe("getSafeCallbackUrl", () => {
    it("allows valid internal routes with queries and hashes", () => {
        expect(getSafeCallbackUrl("/dashboard")).toBe("/dashboard");
        expect(getSafeCallbackUrl("/dashboard?tab=rejected#feedback")).toBe(
            "/dashboard?tab=rejected#feedback",
        );
        expect(getSafeCallbackUrl("/explore?q=drizzle&sort=latest")).toBe(
            "/explore?q=drizzle&sort=latest",
        );
        expect(getSafeCallbackUrl("  /submit  ")).toBe("/submit");
    });

    it("falls back to '/' on empty or missing input", () => {
        expect(getSafeCallbackUrl(null)).toBe("/");
        expect(getSafeCallbackUrl(undefined)).toBe("/");
        expect(getSafeCallbackUrl("")).toBe("/");
        expect(getSafeCallbackUrl("   ")).toBe("/");
    });

    it("blocks external, protocol-relative, backslash, and script URLs", () => {
        expect(getSafeCallbackUrl("https://evil.com")).toBe("/");
        expect(getSafeCallbackUrl("http://evil.com/dashboard")).toBe("/");
        expect(getSafeCallbackUrl("//evil.com")).toBe("/");
        expect(getSafeCallbackUrl("///evil.com")).toBe("/");
        expect(getSafeCallbackUrl("/\\evil.com")).toBe("/");
        expect(getSafeCallbackUrl("  /\\evil.com")).toBe("/");
        expect(getSafeCallbackUrl("javascript:alert(1)")).toBe("/");
        expect(getSafeCallbackUrl("data:text/html,<script>alert(1)</script>")).toBe(
            "/",
        );
    });

    it("prevents redirect loops back onto /sign-in", () => {
        expect(getSafeCallbackUrl("/sign-in")).toBe("/");
        expect(getSafeCallbackUrl("/sign-in?callbackUrl=/dashboard")).toBe("/");
    });
});

describe("isSafeHttpUrl", () => {
    it("accepts valid http and https URLs", () => {
        expect(isSafeHttpUrl("https://atlash-hub.vercel.app")).toBe(true);
        expect(isSafeHttpUrl("http://localhost:3000/products/demo")).toBe(true);
        expect(isSafeHttpUrl("  HTTPS://example.com/path?a=1  ")).toBe(true);
    });

    it("rejects unsafe protocols, empty values, and malformed URLs", () => {
        expect(isSafeHttpUrl(null)).toBe(false);
        expect(isSafeHttpUrl(undefined)).toBe(false);
        expect(isSafeHttpUrl("")).toBe(false);
        expect(isSafeHttpUrl("javascript:alert(1)")).toBe(false);
        expect(isSafeHttpUrl("data:text/html,hi")).toBe(false);
        expect(isSafeHttpUrl("ftp://example.com")).toBe(false);
        expect(isSafeHttpUrl("https://")).toBe(false);
        expect(isSafeHttpUrl("example.com")).toBe(false);
    });
});

describe("sanitizeUrl", () => {
    it("prepends https:// to bare domains and host:port inputs", () => {
        expect(sanitizeUrl("atlash.dev")).toBe("https://atlash.dev");
        expect(sanitizeUrl("  my-tool.io/demo  ")).toBe(
            "https://my-tool.io/demo",
        );
        expect(sanitizeUrl("localhost:3000")).toBe("https://localhost:3000");
    });

    it("preserves existing http/https URLs", () => {
        expect(sanitizeUrl("https://example.com")).toBe("https://example.com");
        expect(sanitizeUrl("http://localhost:3000")).toBe(
            "http://localhost:3000",
        );
    });

    it("does not disguise explicit non-http schemes as https://", () => {
        expect(sanitizeUrl("javascript:alert(1)")).toBe(
            "javascript:alert(1)",
        );
        expect(sanitizeUrl("ftp://files.example.com")).toBe(
            "ftp://files.example.com",
        );
        expect(sanitizeUrl("data:text/html,hi")).toBe("data:text/html,hi");
    });
});
