import { Resend } from "resend";

function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.warn("[AdminAlert] RESEND_API_KEY is not configured.");
    return null;
  }
  return new Resend(apiKey);
}

const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "Atlash Hub <onboarding@resend.dev>";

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

interface AdminAlertParams {
  productName: string;
  tagline: string;
  slug: string;
  submittedBy: string;
  websiteUrl: string;
  githubUrl?: string | null;
  idempotencyKey?: string;
}

export async function sendAdminNewSubmissionEmail(
  payload: AdminAlertParams,
): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const adminRecipients = (
    process.env.ADMIN_ALERT_EMAIL ||
    process.env.ADMIN_EMAILS ||
    ""
  )
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  if (adminRecipients.length === 0) return;

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const moderationUrl = `${appUrl}/admin`;
  const safeProduct = escapeHtml(payload.productName);
  const safeTagline = escapeHtml(payload.tagline);
  const safeSubmittedBy = escapeHtml(payload.submittedBy);
  const safeWebsite = escapeHtml(payload.websiteUrl);
  const safeGithub = payload.githubUrl ? escapeHtml(payload.githubUrl) : null;
  const subject = sanitizeSubject(
    `[New Submission] ${payload.productName} requires moderation`,
  );

  try {
    await resend.emails.send(
      {
        from: FROM_EMAIL,
        to: adminRecipients,
        subject,
        text: `New Product Submission: ${payload.productName}\nSubmitted by: ${payload.submittedBy}\nWebsite: ${payload.websiteUrl}\nReview at: ${moderationUrl}`,
        html: `
                    <!DOCTYPE html>
                    <html lang="en">
                    <body style="margin: 0; padding: 40px 16px; background-color: #EFEFEA; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
                        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
                            <tr>
                                <td align="center">
                                    <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; padding: 36px 32px; text-align: left;">
                                        <tr>
                                            <td>
                                                <span style="font-family: monospace; font-size: 14px; font-weight: 900; letter-spacing: 0.18em; color: #0F201D; text-transform: uppercase;">
                                                    ATLASH &bull; MODERATION ALERT
                                                </span>
                                                <h1 style="font-size: 22px; font-weight: 800; color: #0F201D; margin: 16px 0 12px 0;">
                                                    New Tool Pending Review
                                                </h1>
                                                <p style="font-size: 14px; color: #4A5553; line-height: 1.6; margin: 0 0 20px 0;">
                                                    <strong style="color: #0F201D;">${safeSubmittedBy}</strong> submitted a new product:
                                                </p>
                                                <div style="background-color: #ECECE6; border: 2px solid #0F201D; padding: 18px; margin-bottom: 24px;">
                                                    <h2 style="font-size: 18px; font-weight: 800; color: #0F201D; margin: 0 0 6px 0;">${safeProduct}</h2>
                                                    <p style="font-size: 13px; color: #4A5553; margin: 0 0 12px 0;">${safeTagline}</p>
                                                    <div style="font-family: monospace; font-size: 12px; color: #0F201D;">
                                                        &bull; <strong>Website:</strong> <a href="${safeWebsite}" style="color: #0F201D;">${safeWebsite}</a><br/>
                                                        ${safeGithub ? `&bull; <strong>Repo:</strong> <a href="${safeGithub}" style="color: #0F201D;">${safeGithub}</a><br/>` : ""}
                                                    </div>
                                                </div>
                                                <div style="margin-bottom: 28px;">
                                                    <a href="${moderationUrl}" style="display: inline-block; background-color: #0F201D; color: #FFFFFF; font-family: monospace; font-size: 13px; font-weight: 800; text-decoration: none; text-transform: uppercase; padding: 14px 28px; border: 2px solid #0F201D; box-shadow: 3px 3px 0px #E97B77;">
                                                        Review on Dashboard &rarr;
                                                    </a>
                                                </div>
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
      payload.idempotencyKey
        ? { headers: { "Idempotency-Key": payload.idempotencyKey } }
        : undefined,
    );
  } catch (error) {
    console.error("[AdminAlert] Resend dispatch failed:", error);
  }
}

interface AdminAlertModifiedParams {
  productName: string;
  oldName?: string;
  tagline: string;
  slug: string;
  submittedBy: string;
  websiteUrl: string;
  appUrl: string;
  idempotencyKey?: string;
}

export async function sendAdminResubmissionAlert(
  payload: AdminAlertModifiedParams,
): Promise<void> {
  const resend = getResendClient();
  if (!resend) return;

  const adminRecipients = (
    process.env.ADMIN_ALERT_EMAIL ||
    process.env.ADMIN_EMAILS ||
    ""
  )
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  if (adminRecipients.length === 0) return;

  const moderationUrl = `${payload.appUrl}/admin`;
  const safeProduct = escapeHtml(payload.productName);
  const safeSubmittedBy = escapeHtml(payload.submittedBy);
  const subject = sanitizeSubject(
    `[Resubmission] Creator updated declined tool: ${payload.productName}`,
  );

  try {
    await resend.emails.send(
      {
        from: FROM_EMAIL,
        to: adminRecipients,
        subject,
        text: `Notice: ${payload.submittedBy} addressed moderation feedback and resubmitted "${payload.productName}".\n\nReview: ${moderationUrl}`,
        html: `
                    <!DOCTYPE html>
                    <html lang="en">
                    <body style="margin: 0; padding: 40px 16px; background-color: #FAF9F6; font-family: -apple-system, sans-serif;">
                        <table role="presentation" width="100%" style="max-width: 520px; background-color: #F7F7F2; border: 2px solid #0F201D; box-shadow: 4px 4px 0px #0F201D; padding: 32px; text-align: left;">
                            <tr>
                                <td>
                                    <span style="font-family: monospace; font-size: 11px; font-weight: 800; color: #0F201D;">ATLASH &bull; PROJECT RESUBMISSION</span>
                                    <h1 style="font-size: 20px; font-weight: 900; color: #0F201D; margin: 12px 0;">Declined Tool Resubmitted for Review</h1>
                                    <p style="font-size: 14px; color: #4A5553; line-height: 1.6;">
                                        <strong>${safeSubmittedBy}</strong> updated their submission for <strong>${safeProduct}</strong> and requested re-review.
                                    </p>
                                    <div style="margin: 24px 0;">
                                        <a href="${moderationUrl}" style="background-color: #0F201D; color: #FFFFFF; font-family: monospace; font-size: 12px; font-weight: 800; text-decoration: none; padding: 12px 20px; border: 2px solid #0F201D; box-shadow: 2px 2px 0px #FAC9C2;">
                                            Review Submission &rarr;
                                        </a>
                                    </div>
                                </td>
                            </tr>
                        </table>
                    </body>
                    </html>
                `,
      },
      payload.idempotencyKey
        ? { headers: { "Idempotency-Key": payload.idempotencyKey } }
        : undefined,
    );
  } catch (error) {
    console.error("[AdminResubmissionAlert] Dispatch failed:", error);
  }
}
