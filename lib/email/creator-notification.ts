import { Resend } from "resend";

function getResendClient(): Resend | null {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.warn("[CreatorEmail] RESEND_API_KEY is not configured.");
        return null;
    }
    return new Resend(apiKey);
}

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Atlash Hub <onboarding@resend.dev>";

function escapeHtml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function sanitizeSubject(str: string): string {
    return str.replace(/[\r\n]/g, "").trim();
}

interface CreatorEmailBaseParams {
    creatorEmail: string;
    creatorName: string;
    productName: string;
    productSlug: string;
    appUrl: string;
    idempotencyKey: string;
}

export async function sendCreatorApprovedEmail({
    creatorEmail,
    creatorName,
    productName,
    productSlug,
    appUrl,
    idempotencyKey,
}: CreatorEmailBaseParams): Promise<void> {
    const resend = getResendClient();
    if (!resend) return;

    const liveUrl = `${appUrl}/products/${encodeURIComponent(productSlug)}`;
    const safeProduct = escapeHtml(productName);
    const safeCreator = escapeHtml(creatorName);
    const subject = sanitizeSubject(`[Published] ${productName} is now live on Atlash Hub!`);

    try {
        await resend.emails.send(
            {
                from: FROM_EMAIL,
                to: [creatorEmail],
                subject,
                text: `Hello ${creatorName},\n\nGreat news! Your tool "${productName}" has passed editorial moderation and is now live on the public Atlash Hub explore feed.\n\nView your listing: ${liveUrl}\n\nBest,\nThe Atlash Hub Team`,
                html: `
                    <!DOCTYPE html>
                    <html lang="en">
                    <body style="margin: 0; padding: 40px 16px; background-color: #FAF9F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tr>
                                <td align="center">
                                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; padding: 36px 32px; text-align: left;">
                                        <tr>
                                            <td>
                                                <span style="font-family: monospace; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #0F201D;">
                                                    ATLASH &bull; PUBLICATION NOTICE
                                                </span>
                                                <h1 style="font-size: 22px; font-weight: 900; color: #0F201D; margin: 16px 0 12px 0;">
                                                    Your tool is live on Explore!
                                                </h1>
                                                <p style="font-size: 14px; line-height: 1.6; color: #4A5553; margin: 0 0 20px 0;">
                                                    Hey ${safeCreator}, our moderation team has reviewed and verified <strong style="color: #0F201D;">${safeProduct}</strong>. It is now indexed and discoverable by developers across the community.
                                                </p>
                                                <div style="margin: 28px 0;">
                                                    <a href="${liveUrl}" style="display: inline-block; background-color: #0F201D; color: #FFFFFF; font-family: monospace; font-size: 12px; font-weight: 800; text-decoration: none; text-transform: uppercase; letter-spacing: 0.08em; padding: 14px 24px; border: 2px solid #0F201D; box-shadow: 3px 3px 0px #D2ECDB;">
                                                        View Your Live Product &rarr;
                                                    </a>
                                                </div>
                                                <hr style="border: none; border-top: 1px solid #0F201D15; margin: 24px 0 16px 0;" />
                                                <p style="font-size: 11px; color: #717A78; font-family: monospace; margin: 0;">
                                                    Atlash Hub Registry &bull; Verified Developer Ecosystem
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </body>
                    </html>
                `,
            },
            {
                headers: {
                    "Idempotency-Key": idempotencyKey,
                },
            },
        );
    } catch (err) {
        console.error("[RESEND_APPROVED_EMAIL_ERROR]", err);
    }
}

interface CreatorDeclinedEmailParams extends CreatorEmailBaseParams {
    reason: string;
}

export async function sendCreatorDeclinedEmail({
    creatorEmail,
    creatorName,
    productName,
    reason,
    appUrl,
    idempotencyKey,
}: CreatorDeclinedEmailParams): Promise<void> {
    const resend = getResendClient();
    if (!resend) return;

    const submitUrl = `${appUrl}/submit`;
    const plainReason = reason.trim();
    const safeProduct = escapeHtml(productName);
    const safeCreator = escapeHtml(creatorName);
    const safeReason = escapeHtml(plainReason);
    const subject = sanitizeSubject(`[Review Update] Status regarding ${productName}`);

    try {
        await resend.emails.send(
            {
                from: FROM_EMAIL,
                to: [creatorEmail],
                subject,
                text: `Hello ${creatorName},\n\nThank you for submitting "${productName}" to Atlash Hub. After editorial review, our team has declined this submission for the following reason:\n\n"${plainReason}"\n\nYou are welcome to address this feedback and resubmit your application here: ${submitUrl}\n\nBest,\nThe Atlash Hub Team`,
                html: `
                    <!DOCTYPE html>
                    <html lang="en">
                    <body style="margin: 0; padding: 40px 16px; background-color: #FAF9F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tr>
                                <td align="center">
                                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; padding: 36px 32px; text-align: left;">
                                        <tr>
                                            <td>
                                                <span style="font-family: monospace; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #0F201D;">
                                                    ATLASH &bull; EDITORIAL FEEDBACK
                                                </span>
                                                <h1 style="font-size: 22px; font-weight: 900; color: #0F201D; margin: 16px 0 12px 0;">
                                                    Submission Status Update
                                                </h1>
                                                <p style="font-size: 14px; line-height: 1.6; color: #4A5553; margin: 0 0 16px 0;">
                                                    Hey ${safeCreator}, thank you for submitting <strong style="color: #0F201D;">${safeProduct}</strong>. After reviewing the project metadata and target application, our team could not approve it for the directory due to:
                                                </p>
                                                <div style="background-color: #FFF3F3; border: 2px solid #0F201D; padding: 16px; margin: 20px 0; font-family: monospace; font-size: 13px; color: #0F201D;">
                                                    ${safeReason}
                                                </div>
                                                <p style="font-size: 13px; line-height: 1.5; color: #4A5553; margin: 0 0 24px 0;">
                                                    Feel free to address the items above and resubmit your project once updated.
                                                </p>
                                                <div>
                                                    <a href="${submitUrl}" style="display: inline-block; background-color: #0F201D; color: #FFFFFF; font-family: monospace; font-size: 12px; font-weight: 800; text-decoration: none; text-transform: uppercase; letter-spacing: 0.08em; padding: 12px 20px; border: 2px solid #0F201D; box-shadow: 3px 3px 0px #FAC9C2;">
                                                        Submit an Updated Version &rarr;
                                                    </a>
                                                </div>
                                                <hr style="border: none; border-top: 1px solid #0F201D15; margin: 24px 0 16px 0;" />
                                                <p style="font-size: 11px; color: #717A78; font-family: monospace; margin: 0;">
                                                    Atlash Hub Moderation Engine
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </body>
                    </html>
                `,
            },
            {
                headers: {
                    "Idempotency-Key": idempotencyKey,
                },
            },
        );
    } catch (err) {
        console.error("[RESEND_DECLINED_EMAIL_ERROR]", err);
    }
}

interface CreatorDeletedEmailParams extends CreatorEmailBaseParams {
    reason: string;
}

export async function sendCreatorDeletedEmail({
    creatorEmail,
    creatorName,
    productName,
    reason,
    idempotencyKey,
}: CreatorDeletedEmailParams): Promise<void> {
    const resend = getResendClient();
    if (!resend) return;

    const plainReason = reason.trim();
    const safeProduct = escapeHtml(productName);
    const safeCreator = escapeHtml(creatorName);
    const safeReason = escapeHtml(plainReason);
    const subject = sanitizeSubject(`[Notice] ${productName} removed from Atlash Hub`);

    try {
        await resend.emails.send(
            {
                from: FROM_EMAIL,
                to: [creatorEmail],
                subject,
                text: `Hello ${creatorName},\n\nThis notice confirms that "${productName}" has been permanently removed from Atlash Hub.\n\nReason: ${plainReason}\n\nBest,\nThe Atlash Hub Team`,
                html: `
                    <!DOCTYPE html>
                    <html lang="en">
                    <body style="margin: 0; padding: 40px 16px; background-color: #FAF9F6; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tr>
                                <td align="center">
                                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; padding: 36px 32px; text-align: left;">
                                        <tr>
                                            <td>
                                                <span style="font-family: monospace; font-size: 11px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.1em; color: #C93B2B;">
                                                    ATLASH &bull; REMOVAL NOTICE
                                                </span>
                                                <h1 style="font-size: 22px; font-weight: 900; color: #0F201D; margin: 16px 0 12px 0;">
                                                    Listing Permanently Removed
                                                </h1>
                                                <p style="font-size: 14px; line-height: 1.6; color: #4A5553; margin: 0 0 16px 0;">
                                                    Hey ${safeCreator}, <strong style="color: #0F201D;">${safeProduct}</strong> has been deleted from the registry:
                                                </p>
                                                <div style="background-color: #FFF3F3; border: 2px solid #0F201D; padding: 14px; margin: 16px 0; font-family: monospace; font-size: 12px; color: #0F201D;">
                                                    ${safeReason}
                                                </div>
                                                <hr style="border: none; border-top: 1px solid #0F201D15; margin: 24px 0 16px 0;" />
                                                <p style="font-size: 11px; color: #717A78; font-family: monospace; margin: 0;">
                                                    Atlash Hub Administrative Operations
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </body>
                    </html>
                `,
            },
            {
                headers: {
                    "Idempotency-Key": idempotencyKey,
                },
            },
        );
    } catch (err) {
        console.error("[RESEND_DELETED_EMAIL_ERROR]", err);
    }
}
