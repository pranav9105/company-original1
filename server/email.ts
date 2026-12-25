import nodemailer from 'nodemailer';
import { generateId, readStore, writeStore, type EmailNotificationRecord } from './store.js';

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export function getAdminNotificationRecipient(): string {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || process.env.ADMIN_EMAIL?.trim() || 'desaiengg1@gmail.com';
}

export async function dispatchEmailNotification(params: {
  recipient: string;
  subject: string;
  text: string;
  category: EmailNotificationRecord['category'];
}): Promise<EmailNotificationRecord> {
  const store = readStore();
  let status: EmailNotificationRecord['status'] = 'queued_smtp_unconfigured';
  let detail = 'SMTP environment variables are not configured; notification logged internally.';

  if (isSmtpConfigured()) {
    try {
      const port = Number(process.env.SMTP_PORT || 587);
      const secure = port === 465 || process.env.SMTP_SECURE === 'true';
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port,
        secure,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: params.recipient,
        subject: params.subject,
        text: params.text,
      });
      status = 'sent';
      detail = 'Email dispatched via configured SMTP server.';
    } catch (err) {
      status = 'failed';
      detail = err instanceof Error ? err.message.slice(0, 200) : 'SMTP delivery failed.';
    }
  }

  const record: EmailNotificationRecord = {
    id: generateId('mail'),
    recipient: params.recipient,
    subject: params.subject.slice(0, 180),
    category: params.category,
    status,
    detail,
    createdAt: new Date().toISOString(),
  };

  store.emailNotifications.unshift(record);
  if (store.emailNotifications.length > 200) {
    store.emailNotifications = store.emailNotifications.slice(0, 200);
  }
  writeStore(store);
  return record;
}
