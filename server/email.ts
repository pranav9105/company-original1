import nodemailer from 'nodemailer';
import {
  generateId,
  readStore,
  writeStore,
  type EmailNotificationRecord,
  type RfqRecord,
} from './store.js';

export function getMissingSmtpVars(): string[] {
  const missing: string[] = [];
  if (!process.env.SMTP_HOST?.trim()) missing.push('SMTP_HOST');
  if (!process.env.SMTP_USER?.trim()) missing.push('SMTP_USER');
  if (!process.env.SMTP_PASS?.trim()) missing.push('SMTP_PASS');
  return missing;
}

export function isSmtpConfigured(): boolean {
  return getMissingSmtpVars().length === 0;
}

export function createSmtpTransporter() {
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = port === 465 || process.env.SMTP_SECURE?.trim().toLowerCase() === 'true';
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST?.trim(),
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: {
      user: process.env.SMTP_USER?.trim(),
      pass: process.env.SMTP_PASS?.trim(),
    },
  });
}

export async function verifySmtpConnection(): Promise<{
  configured: boolean;
  verified: boolean;
  missingVars: string[];
  detail: string;
}> {
  const missingVars = getMissingSmtpVars();
  if (missingVars.length > 0) {
    return {
      configured: false,
      verified: false,
      missingVars,
      detail: `Missing required environment variables: ${missingVars.join(', ')}.`,
    };
  }
  try {
    const transporter = createSmtpTransporter();
    await transporter.verify();
    console.log(
      `[SMTP] Verified connection host=${process.env.SMTP_HOST?.trim()} port=${Number(process.env.SMTP_PORT || 587)}`
    );
    return {
      configured: true,
      verified: true,
      missingVars: [],
      detail: 'SMTP connection verified successfully.',
    };
  } catch (err) {
    const detail = err instanceof Error ? err.message.slice(0, 240) : 'SMTP verification failed.';
    console.error(`[SMTP] Verification failed host=${process.env.SMTP_HOST?.trim()} error="${detail}"`);
    return {
      configured: true,
      verified: false,
      missingVars: [],
      detail,
    };
  }
}

export function getAdminNotificationRecipient(): string {
  return (
    process.env.OWNER_EMAIL?.trim() ||
    process.env.ADMIN_NOTIFICATION_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    readStore().adminCredential?.email?.trim() ||
    'desaiengg1@gmail.com'
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatSubmissionTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      dateStyle: 'medium',
      timeStyle: 'short',
    }) + ' IST';
  } catch {
    return iso;
  }
}

export function buildOwnerRfqEmail(params: {
  rfq: RfqRecord;
  appUrl: string;
  attachmentUrl: string | null;
}): { subject: string; text: string; html: string } {
  const { rfq, appUrl, attachmentUrl } = params;
  const baseUrl = appUrl.replace(/\/+$/, '');
  const adminRfqUrl = `${baseUrl}/#/admin`;
  const logoUrl = `${baseUrl}/dew-logo.svg`;
  const submittedAt = formatSubmissionTime(rfq.createdAt);
  const subject = `New RFQ Received – Desai Engineering Works | RFQ #${rfq.referenceCode}`;

  const textLines = [
    'New RFQ Received – Desai Engineering Works',
    `RFQ Reference: ${rfq.referenceCode}`,
    `Submitted: ${submittedAt}`,
    '',
    'Customer Details:',
    `- Name: ${rfq.contactName}`,
    `- Company: ${rfq.company}`,
    `- Email: ${rfq.email}`,
    `- Phone: ${rfq.phone || 'Not provided'}`,
    '',
    'Product & Technical Specifications:',
    `- Component: ${rfq.componentName}`,
    `- Quantity: ${rfq.quantity}`,
    `- Material: ${rfq.material}`,
    `- Process: ${rfq.processType}`,
    `- Delivery Requirements: ${rfq.deliveryDate || 'To be discussed'}`,
    '',
    'Customer Message:',
    rfq.notes || 'No additional notes provided.',
    '',
    attachmentUrl
      ? `Engineering Drawing (${rfq.cadOriginalName || 'Attachment'}): ${attachmentUrl} (secure link, expires in 7 days)`
      : 'Engineering Drawing / Attachment: None uploaded',
    '',
    `View RFQ in Admin Dashboard: ${adminRfqUrl}`,
  ];

  const row = (label: string, value: string) => `
    <tr>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#475569;font-size:13px;font-weight:600;width:36%;vertical-align:top;">${escapeHtml(label)}</td>
      <td style="padding:10px 14px;border-bottom:1px solid #e2e8f0;color:#0f172a;font-size:13px;vertical-align:top;">${escapeHtml(value)}</td>
    </tr>`;

  const attachmentSection = attachmentUrl
    ? `
      <div style="margin-top:20px;padding:16px;border:1px solid #bfdbfe;background:#eff6ff;border-radius:10px;">
        <p style="margin:0 0 8px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:#1d4ed8;">
          Engineering Drawing &amp; Attachment
        </p>
        <p style="margin:0 0 12px;font-size:13px;color:#1e293b;">
          File: <strong>${escapeHtml(rfq.cadOriginalName || 'Uploaded Drawing')}</strong>
        </p>
        <a href="${escapeHtml(attachmentUrl)}" style="display:inline-block;background:#1d4ed8;color:#ffffff;text-decoration:none;font-size:13px;font-weight:600;padding:10px 18px;border-radius:8px;">
          Download Secure Attachment
        </a>
        <p style="margin:8px 0 0;font-size:11px;color:#64748b;">
          Signed download link — expires automatically in 7 days.
        </p>
      </div>`
    : `
      <div style="margin-top:20px;padding:14px 16px;border:1px solid #e2e8f0;background:#f8fafc;border-radius:10px;">
        <p style="margin:0;font-size:13px;color:#64748b;">
          <strong>Attachment:</strong> No engineering drawing was uploaded with this RFQ.
        </p>
      </div>`;

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(subject)}</title>
  </head>
  <body style="margin:0;padding:24px 12px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
      <tr>
        <td style="background:#060b16;padding:24px 28px;border-bottom:3px solid #f59e0b;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td style="vertical-align:middle;">
                <img src="${escapeHtml(logoUrl)}" alt="Desai Engineering Works" height="40" style="display:block;height:40px;width:auto;border:0;" />
              </td>
              <td style="text-align:right;vertical-align:middle;">
                <span style="display:inline-block;background:#f59e0b;color:#060b16;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;padding:6px 12px;border-radius:999px;">
                  New RFQ Alert
                </span>
              </td>
            </tr>
          </table>
          <h1 style="margin:18px 0 6px;font-size:22px;line-height:1.3;color:#ffffff;">
            New RFQ Received
          </h1>
          <p style="margin:0;font-size:13px;color:#94a3b8;">
            Desai Engineering Works &middot; MIDC Bhosari, Pune
          </p>
        </td>
      </tr>

      <tr>
        <td style="padding:24px 28px;">
          <div style="background:#fffbeb;border:1px solid #fcd34d;border-radius:10px;padding:14px 18px;margin-bottom:22px;">
            <p style="margin:0 0 4px;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.1em;color:#92400e;">
              RFQ Reference Number
            </p>
            <p style="margin:0;font-size:20px;font-weight:800;letter-spacing:0.04em;color:#78350f;">
              ${escapeHtml(rfq.referenceCode)}
            </p>
            <p style="margin:6px 0 0;font-size:12px;color:#92400e;">
              Submitted on ${escapeHtml(submittedAt)}
            </p>
          </div>

          <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;color:#1e293b;">
            Customer Details
          </h2>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;margin-bottom:22px;">
            ${row('Customer Name', rfq.contactName)}
            ${row('Company Name', rfq.company)}
            ${row('Email Address', rfq.email)}
            ${row('Phone Number', rfq.phone || 'Not provided')}
          </table>

          <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;color:#1e293b;">
            Product &amp; Technical Specifications
          </h2>
          <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;margin-bottom:22px;">
            ${row('Product / Component', rfq.componentName)}
            ${row('Required Quantity', rfq.quantity)}
            ${row('Material', rfq.material)}
            ${row('Process / Specification', rfq.processType)}
            ${row('Delivery Requirements', rfq.deliveryDate || 'To be discussed')}
          </table>

          <h2 style="margin:0 0 10px;font-size:14px;text-transform:uppercase;letter-spacing:0.08em;color:#1e293b;">
            Customer Message
          </h2>
          <div style="padding:14px 16px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;font-size:13px;line-height:1.6;color:#1e293b;white-space:pre-wrap;">${escapeHtml(rfq.notes || 'No additional message provided.')}</div>

          ${attachmentSection}

          <div style="margin-top:26px;text-align:center;">
            <a href="${escapeHtml(adminRfqUrl)}" style="display:inline-block;background:#f59e0b;color:#060b16;text-decoration:none;font-size:14px;font-weight:700;padding:13px 28px;border-radius:999px;">
              View RFQ in Admin Dashboard
            </a>
          </div>
        </td>
      </tr>

      <tr>
        <td style="background:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;text-align:center;">
          <p style="margin:0;font-size:11px;color:#64748b;line-height:1.5;">
            Automated notification from Desai Engineering Works Portal.<br />
            S-Block, Plot No. 218, MIDC Bhosari, Pune 411026 &middot; +91 9422028029
          </p>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  return { subject, text: textLines.join('\n'), html };
}

export async function dispatchEmailNotification(params: {
  recipient: string;
  subject: string;
  text: string;
  html?: string;
  category: EmailNotificationRecord['category'];
  rfqId?: string;
  dedupeKey?: string;
  force?: boolean;
}): Promise<EmailNotificationRecord> {
  const store = readStore();

  // Prevent duplicate emails when a request is retried
  if (params.dedupeKey && !params.force) {
    const existing = store.emailNotifications.find(
      (n) => n.dedupeKey === params.dedupeKey && n.status === 'sent'
    );
    if (existing) {
      console.log(
        `[EMAIL] Skipped duplicate notification (dedupeKey=${params.dedupeKey}, existing=${existing.id})`
      );
      return existing;
    }
  }

  const missingVars = getMissingSmtpVars();
  let status: EmailNotificationRecord['status'] =
    missingVars.length > 0 ? 'queued_smtp_unconfigured' : 'pending';
  let detail =
    missingVars.length > 0
      ? `SMTP not configured (missing: ${missingVars.join(', ')}); notification saved internally.`
      : 'Preparing SMTP delivery.';
  const nowIso = new Date().toISOString();

  if (missingVars.length === 0) {
    try {
      const transporter = createSmtpTransporter();
      await transporter.sendMail({
        from: process.env.SMTP_FROM?.trim() || process.env.SMTP_USER?.trim(),
        to: params.recipient,
        subject: params.subject,
        text: params.text,
        ...(params.html ? { html: params.html } : {}),
      });
      status = 'sent';
      detail = 'Email delivered via SMTP server.';
      console.log(
        `[EMAIL] SENT category=${params.category} rfqId=${params.rfqId || '-'} attempt=${
          (params.dedupeKey ? store.emailNotifications.filter((n) => n.dedupeKey === params.dedupeKey).length : 0) + 1
        }`
      );
    } catch (err) {
      status = 'failed';
      detail = err instanceof Error ? err.message.slice(0, 240) : 'SMTP delivery failed.';
      console.error(
        `[EMAIL] FAILED category=${params.category} rfqId=${params.rfqId || '-'} error="${detail}"`
      );
    }
  } else {
    console.warn(
      `[EMAIL] QUEUED category=${params.category} rfqId=${params.rfqId || '-'} missing=${missingVars.join(',')}`
    );
  }

  const prevAttempts = params.dedupeKey
    ? store.emailNotifications.filter((n) => n.dedupeKey === params.dedupeKey).length
    : 0;

  const record: EmailNotificationRecord = {
    id: generateId('mail'),
    recipient: params.recipient,
    subject: params.subject.slice(0, 180),
    category: params.category,
    status,
    detail,
    rfqId: params.rfqId,
    dedupeKey: params.dedupeKey,
    attempts: prevAttempts + 1,
    lastAttemptAt: nowIso,
    createdAt: nowIso,
  };

  store.emailNotifications.unshift(record);
  if (store.emailNotifications.length > 200) {
    store.emailNotifications = store.emailNotifications.slice(0, 200);
  }
  writeStore(store);
  return record;
}
