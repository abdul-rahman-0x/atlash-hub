"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { z } from "zod";
import { db } from "@/db";
import { products } from "@/db/schema";
import { and, eq, inArray } from "drizzle-orm";
import { getCurrentSession } from "@/lib/auth-session";
import {
  CreatorActionResult,
  CreatorEditProductInput,
  PRODUCT_LIMITS,
} from "@/types";
import { sendAdminResubmissionAlert } from "@/lib/email/admin-notification";

function sanitizeUrl(url: string): string {
  let sanitized = url.trim();
  if (!sanitized) return "";
  if (!/^https?:\/\//i.test(sanitized)) {
    sanitized = `https://${sanitized}`;
  }
  return sanitized;
}

const ProductIdSchema = z.number().int().positive("Invalid product ID.");

const CreatorEditSchema = z.object({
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
          (val) => /^https?:\/\//i.test(val),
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
    .refine((val) => {
      const parsed = val
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);
      return parsed.length > 0;
    }, "Please provide at least one valid, non-empty category tag."),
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
 * Updates a pending product submission.
 * Enforces strict immutability: Live (approved) products cannot be modified directly.
 */
export async function updateCreatorProductAction(
  productId: number,
  data: CreatorEditProductInput,
): Promise<CreatorActionResult> {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthenticated. Please sign in." };
  }

  const idParsed = ProductIdSchema.safeParse(productId);
  if (!idParsed.success) {
    return { success: false, message: "Invalid product identifier." };
  }

  const validated = CreatorEditSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      message: "Validation failed. Please correct the highlighted errors.",
      errors: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const cleanTags = validated.data.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 6);

    // Atomic CAS: Only update if the product belongs to this user AND is currently pending
    const [updated] = await db
      .update(products)
      .set({
        name: validated.data.name,
        websiteUrl: validated.data.websiteUrl,
        tagline: validated.data.tagline,
        description: validated.data.description,
        tags: cleanTags,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(products.id, idParsed.data),
          eq(products.userId, session.user.id),
          eq(products.status, "pending"), // Live and rejected items are locked against this action
        ),
      )
      .returning({
        id: products.id,
        slug: products.slug,
      });

    if (!updated) {
      return {
        success: false,
        message:
          "Only pending submissions can be edited. Verified live listings are locked.",
      };
    }

    revalidatePath("/dashboard");
    revalidatePath("/admin");

    return {
      success: true,
      requiresReview: true,
      message: "Pending submission updated successfully.",
    };
  } catch (error) {
    console.error("[UPDATE_CREATOR_PRODUCT_ERROR]", error);
    return {
      success: false,
      message: "Failed to update project. Please try again.",
    };
  }
}

/**
 * Resubmits a previously declined tool with updated details.
 */
export async function resubmitProductAction(
  productId: number,
  data: CreatorEditProductInput,
): Promise<CreatorActionResult> {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthenticated. Please sign in." };
  }

  const idParsed = ProductIdSchema.safeParse(productId);
  if (!idParsed.success) {
    return { success: false, message: "Invalid product identifier." };
  }

  const validated = CreatorEditSchema.safeParse(data);
  if (!validated.success) {
    return {
      success: false,
      message: "Validation failed. Please correct the form fields.",
      errors: validated.error.flatten().fieldErrors,
    };
  }

  try {
    const cleanTags = validated.data.tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 6);

    // Atomic CAS: Transitions from rejected to pending in-place
    const [resubmitted] = await db
      .update(products)
      .set({
        name: validated.data.name,
        websiteUrl: validated.data.websiteUrl,
        tagline: validated.data.tagline,
        description: validated.data.description,
        tags: cleanTags,
        status: "pending",
        approvedAt: null,
        moderationReason: null,
        updatedAt: new Date(),
      })
      .where(
        and(
          eq(products.id, idParsed.data),
          eq(products.userId, session.user.id),
          eq(products.status, "rejected"),
        ),
      )
      .returning();

    if (!resubmitted) {
      return {
        success: false,
        message: "Tool not found or its status changed concurrently.",
      };
    }

    revalidatePath("/dashboard");
    revalidatePath("/admin");

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL || "https://atlash-hub.vercel.app";
    const idempotencyKey = `atlash-admin-resubmit-${resubmitted.id}-${Date.now()}`;

    after(async () => {
      await sendAdminResubmissionAlert({
        productName: resubmitted.name,
        tagline: resubmitted.tagline ?? "",
        slug: resubmitted.slug,
        submittedBy: resubmitted.submittedBy ?? "Builder",
        websiteUrl: resubmitted.websiteUrl ?? "",
        appUrl,
        idempotencyKey,
      });
    });

    return {
      success: true,
      requiresReview: true,
      message: "Project resubmitted! It has re-entered the moderation queue.",
    };
  } catch (error) {
    console.error("[RESUBMIT_PRODUCT_ERROR]", error);
    return {
      success: false,
      message: "Failed to resubmit project. Please try again.",
    };
  }
}

/**
 * Permanently deletes an approved tool or withdraws a pending submission.
 * Rejects deletion of declined tools (makers must use Fix & Resubmit).
 */
export async function withdrawProductAction(
  productId: number,
): Promise<CreatorActionResult> {
  const session = await getCurrentSession();
  if (!session?.user?.id) {
    return { success: false, message: "Unauthenticated. Please sign in." };
  }

  const idParsed = ProductIdSchema.safeParse(productId);
  if (!idParsed.success) {
    return { success: false, message: "Invalid product identifier." };
  }

  try {
    const [existing] = await db
      .select({ id: products.id, status: products.status })
      .from(products)
      .where(
        and(
          eq(products.id, idParsed.data),
          eq(products.userId, session.user.id),
        ),
      )
      .limit(1);

    if (!existing) {
      return { success: false, message: "Tool not found or already deleted." };
    }

    if (existing.status === "rejected") {
      return {
        success: false,
        message:
          "Declined tools cannot be deleted. Please use 'Fix & Resubmit' to update your listing.",
      };
    }

    const [deleted] = await db
      .delete(products)
      .where(
        and(
          eq(products.id, idParsed.data),
          eq(products.userId, session.user.id),
          inArray(products.status, ["pending", "approved"]),
        ),
      )
      .returning({
        id: products.id,
        name: products.name,
        slug: products.slug,
        status: products.status,
      });

    if (!deleted) {
      return {
        success: false,
        message: "Tool not found or already deleted.",
      };
    }

    if (deleted.status === "approved") {
      revalidatePath(`/products/${deleted.slug}`);
      revalidatePath("/explore");
      revalidatePath("/");
      revalidatePath("/dashboard");
      revalidatePath("/admin");
    } else {
      revalidatePath("/dashboard");
      revalidatePath("/admin");
    }

    return {
      success: true,
      message:
        deleted.status === "pending"
          ? "Submission withdrawn successfully. Your daily quota slot was restored."
          : `"${deleted.name}" permanently deleted.`,
    };
  } catch (error) {
    console.error("[WITHDRAW_PRODUCT_ERROR]", error);
    return {
      success: false,
      message: "Failed to delete tool. Please try again.",
    };
  }
}
