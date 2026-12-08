import { describe, expect, it } from "vitest";
import {
    ModerationReasonSchema,
    ProductFormSchema,
    ProductIdSchema,
    parseProductTags,
    slugify,
} from "@/lib/products/product-validations";
import { PRODUCT_LIMITS } from "@/types";

const validPayload = {
    name: "Atlash CLI",
    websiteUrl: "atlash.dev",
    tagline: "Zero-config developer tool launcher",
    tags: "CLI, DevTools, Open Source",
    description:
        "A fast developer utility for discovering, benchmarking, and shipping CLI workflows.",
};

describe("ProductFormSchema", () => {
    it("accepts valid inputs, trims whitespace, and normalizes bare domains", () => {
        const result = ProductFormSchema.safeParse({
            name: "  Atlash CLI  ",
            websiteUrl: "  atlash.dev/docs  ",
            tagline: "  Zero-config developer tool launcher  ",
            tags: "  CLI, DevTools  ",
            description: `  ${validPayload.description}  `,
        });

        expect(result.success).toBe(true);
        if (result.success) {
            expect(result.data.name).toBe("Atlash CLI");
            expect(result.data.websiteUrl).toBe("https://atlash.dev/docs");
        }
    });

    it("rejects whitespace-only required text fields", () => {
        const result = ProductFormSchema.safeParse({
            name: "   ",
            websiteUrl: "https://atlash.dev",
            tagline: "   ",
            tags: "   ",
            description: "          ",
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            const fields = result.error.flatten().fieldErrors;
            expect(fields.name).toBeDefined();
            expect(fields.tagline).toBeDefined();
            expect(fields.tags).toBeDefined();
            expect(fields.description).toBeDefined();
        }
    });

    it("rejects comma-only tag strings like ',,,'", () => {
        const result = ProductFormSchema.safeParse({
            ...validPayload,
            tags: " , , , ",
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            expect(result.error.flatten().fieldErrors.tags).toBeDefined();
        }
    });

    it("rejects javascript:, data:, and ftp: URLs", () => {
        for (const badUrl of [
            "javascript:alert(1)",
            "data:text/html,<script>alert(1)</script>",
            "ftp://files.example.com",
            "https://",
        ]) {
            const result = ProductFormSchema.safeParse({
                ...validPayload,
                websiteUrl: badUrl,
            });
            expect(result.success).toBe(false);
        }
    });

    it("enforces PRODUCT_LIMITS maximum lengths", () => {
        const result = ProductFormSchema.safeParse({
            name: "a".repeat(PRODUCT_LIMITS.name + 1),
            websiteUrl: `https://example.com/${"a".repeat(PRODUCT_LIMITS.websiteUrl)}`,
            tagline: "a".repeat(PRODUCT_LIMITS.tagline + 1),
            tags: "a".repeat(PRODUCT_LIMITS.tags + 1),
            description: "a".repeat(PRODUCT_LIMITS.description + 1),
        });

        expect(result.success).toBe(false);
        if (!result.success) {
            const fields = result.error.flatten().fieldErrors;
            expect(fields.name).toBeDefined();
            expect(fields.websiteUrl).toBeDefined();
            expect(fields.tagline).toBeDefined();
            expect(fields.tags).toBeDefined();
            expect(fields.description).toBeDefined();
        }
    });
});

describe("parseProductTags", () => {
    it("trims, lowercases, deduplicates, strips blanks, and caps at 6 tags", () => {
        expect(
            parseProductTags(
                " AI , ai , DevTools , , Next.js, Postgres, Drizzle, TypeScript, Extra ",
            ),
        ).toEqual([
            "ai",
            "devtools",
            "next.js",
            "postgres",
            "drizzle",
            "typescript",
        ]);
    });
});

describe("ModerationReasonSchema", () => {
    it("accepts trimmed reasons between 3 and 300 characters", () => {
        const res = ModerationReasonSchema.safeParse("  Broken demo link  ");
        expect(res.success).toBe(true);
        if (res.success) {
            expect(res.data).toBe("Broken demo link");
        }

        expect(ModerationReasonSchema.safeParse("a".repeat(300)).success).toBe(
            true,
        );
    });

    it("rejects whitespace-only, under 3 chars, and over 300 chars", () => {
        expect(ModerationReasonSchema.safeParse("   ").success).toBe(false);
        expect(ModerationReasonSchema.safeParse("  ab  ").success).toBe(false);
        expect(ModerationReasonSchema.safeParse("a".repeat(301)).success).toBe(
            false,
        );
    });
});

describe("ProductIdSchema", () => {
    it("accepts positive integers and rejects invalid numbers", () => {
        expect(ProductIdSchema.safeParse(1).success).toBe(true);
        expect(ProductIdSchema.safeParse(42).success).toBe(true);
        expect(ProductIdSchema.safeParse(0).success).toBe(false);
        expect(ProductIdSchema.safeParse(-3).success).toBe(false);
        expect(ProductIdSchema.safeParse(1.5).success).toBe(false);
        expect(ProductIdSchema.safeParse(Number.NaN).success).toBe(false);
    });
});

describe("slugify", () => {
    it("normalizes mixed case, spaces, punctuation, and repeated hyphens", () => {
        expect(slugify("  Atlash Hub v2!  ")).toBe("atlash-hub-v2");
        expect(slugify("Next.js --- Starter")).toBe("nextjs-starter");
    });

    it("falls back to 'tool' when no alphanumeric characters remain", () => {
        expect(slugify("!!!")).toBe("tool");
        expect(slugify("   ")).toBe("tool");
        expect(slugify("🚀✨")).toBe("tool");
    });
});
