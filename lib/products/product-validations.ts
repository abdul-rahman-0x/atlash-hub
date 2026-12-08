import { z } from "zod";
import { PRODUCT_LIMITS } from "@/types";
import { isSafeHttpUrl, sanitizeUrl } from "@/lib/security/url";

export const ProductIdSchema = z
    .number()
    .int("Invalid product ID.")
    .positive("Invalid product ID.");

export const ModerationReasonSchema = z
    .string()
    .trim()
    .min(3, "Moderation reason must be at least 3 characters.")
    .max(300, "Moderation reason must be at most 300 characters.");

/**
 * Normalizes a comma-separated tag string into up to 6 unique, lowercase tags.
 */
export function parseProductTags(rawTags: string): string[] {
    const normalized = rawTags
        .split(",")
        .map((tag) => tag.trim().toLowerCase())
        .filter(Boolean);

    return Array.from(new Set(normalized)).slice(0, 6);
}

/**
 * Generates a URL-safe slug, falling back to "tool" when no alphanumeric characters remain.
 */
export function slugify(text: string): string {
    const cleaned = text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\w\-]+/g, "")
        .replace(/\-\-+/g, "-")
        .replace(/^-+|-+$/g, "");

    return cleaned || "tool";
}

/**
 * Unified validation schema shared by /submit (addProductAction)
 * and /dashboard (updateCreatorProductAction, resubmitProductAction).
 */
export const ProductFormSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Product name must be at least 2 characters.")
        .max(
            PRODUCT_LIMITS.name,
            `Product name can be at most ${PRODUCT_LIMITS.name} characters.`,
        ),

    websiteUrl: z
        .string()
        .trim()
        .max(
            PRODUCT_LIMITS.websiteUrl,
            `Website URL can be at most ${PRODUCT_LIMITS.websiteUrl} characters.`,
        )
        .transform((val) => sanitizeUrl(val))
        .pipe(
            z
                .string()
                .max(
                    PRODUCT_LIMITS.websiteUrl,
                    `Website URL can be at most ${PRODUCT_LIMITS.websiteUrl} characters.`,
                )
                .url("Please enter a valid website URL.")
                .refine(
                    (val) => isSafeHttpUrl(val),
                    "URL must use http:// or https:// protocol.",
                ),
        ),

    tagline: z
        .string()
        .trim()
        .min(3, "Tagline must be at least 3 characters.")
        .max(
            PRODUCT_LIMITS.tagline,
            `Tagline can be at most ${PRODUCT_LIMITS.tagline} characters.`,
        ),

    tags: z
        .string()
        .trim()
        .min(1, "Please provide at least one category tag.")
        .max(
            PRODUCT_LIMITS.tags,
            `Tags can be at most ${PRODUCT_LIMITS.tags} characters.`,
        )
        .refine(
            (val) => parseProductTags(val).length > 0,
            "Please provide at least one valid, non-empty category tag.",
        ),

    description: z
        .string()
        .trim()
        .min(10, "Description must be at least 10 characters.")
        .max(
            PRODUCT_LIMITS.description,
            `Description can be at most ${PRODUCT_LIMITS.description} characters.`,
        ),
});

/**
 * @deprecated Kept for backward compatibility; prefer ProductFormSchema for submissions/edits.
 */
export const productSchema = z.object({
    name: z
        .string()
        .min(3, { message: "Name must be at least 3 characters" })
        .max(120, { message: "Name must be less than 120 characters" }),
    slug: z
        .string()
        .min(3, { message: "Slug must be at least 3 characters" })
        .max(140, { message: "Slug must be less than 140 characters" })
        .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
            message:
                "Slug must be lowercase and contain only letters and numbers and hyphens",
        }),
    tagline: z
        .string()
        .max(200, { message: "Tagline must be less than 200 characters" }),
    description: z.string().optional(),
    websiteUrl: z.string().min(1, { message: "Website URL is required" }),
    tags: z
        .string()
        .min(1, { message: "Tags are required" })
        .transform((val) =>
            val.split(",").map((tag) => tag.trim().toLowerCase()),
        ),
});
