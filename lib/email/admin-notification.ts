import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

interface AdminAlertParams {
    productName: string;
    tagline: string;
    slug: string;
    submittedBy: string;
    websiteUrl: string;
}

/**
 * Dispatches an email alert to platform administrators when a new project is submitted.
 * Designed to execute inside Next.js after() so failures never impact user responses.
 */
export async function sendAdminNewSubmissionEmail(payload: AdminAlertParams): Promise<void> {
    const adminRecipients = (process.env.ADMIN_ALERT_EMAIL || process.env.ADMIN_EMAILS || "")
        .split(",")
        .map((email) => email.trim())
        .filter(Boolean);

    if (adminRecipients.length === 0) {
        console.warn("[AdminAlert] No admin recipient email configured in ADMIN_ALERT_EMAIL.");
        return;
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const moderationUrl = `${appUrl}/admin`;

    try {
        await resend.emails.send({
            from: "Atlash Hub <onboarding@resend.dev>",
            to: adminRecipients,
            subject: `[New Submission] ${payload.productName} requires moderation`,
            html: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="utf-8">
                    <title>New Product Submission</title>
                </head>
                <body style="margin: 0; padding: 40px 16px; background-color: #EFEFEA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                        <tr>
                            <td align="center">
                                <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; text-align: left;">
                                    <tr>
                                        <td style="padding: 36px 32px;">
                                            <div style="margin-bottom: 24px;">
                                                <span style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 14px; font-weight: 900; letter-spacing: 0.18em; color: #0F201D; text-transform: uppercase;">
                                                    ATLASH &bull; MODERATION ALERT
                                                </span>
                                            </div>

                                            <h1 style="font-size: 22px; font-weight: 800; color: #0F201D; line-height: 1.3; margin: 0 0 12px 0;">
                                                New Tool Pending Review
                                            </h1>

                                            <p style="font-size: 14px; line-height: 1.6; color: #4A5553; margin: 0 0 20px 0;">
                                                <strong style="color: #0F201D;">${payload.submittedBy}</strong> has submitted a new product to Atlash Hub:
                                            </p>

                                            <!-- Product Metadata Box -->
                                            <div style="background-color: #ECECE6; border: 2px solid #0F201D; padding: 18px; margin-bottom: 24px;">
                                                <h2 style="font-size: 18px; font-weight: 800; color: #0F201D; margin: 0 0 6px 0;">
                                                    ${payload.productName}
                                                </h2>
                                                <p style="font-size: 13px; color: #4A5553; margin: 0 0 12px 0;">
                                                    ${payload.tagline}
                                                </p>
                                                <div style="font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 12px; color: #0F201D;">
                                                    &bull; <strong>Website:</strong> <a href="${payload.websiteUrl}" style="color: #0F201D;">${payload.websiteUrl}</a><br/>
                                                </div>
                                            </div>

                                            <!-- Action Button -->
                                            <div style="margin-bottom: 28px;">
                                                <a href="${moderationUrl}" target="_blank" style="display: inline-block; background-color: #0F201D; color: #FFFFFF; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; font-size: 13px; font-weight: 800; text-decoration: none; text-transform: uppercase; letter-spacing: 0.08em; padding: 14px 28px; border: 2px solid #0F201D; box-shadow: 3px 3px 0px #E97B77;">
                                                    Review on Dashboard &rarr;
                                                </a>
                                            </div>

                                            <hr style="border: none; border-top: 1px solid #E2E6E2; margin: 24px 0 16px 0;" />
                                            <p style="font-size: 11px; color: #A0A8A5; margin: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;">
                                                Atlash Hub Moderation Engine &bull; Automated notification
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
        });
    } catch (error) {
        // Log cleanly to server console without crashing unhandled in background tasks
        console.error("[AdminAlert] Resend dispatch failed:", error);
    }
}
