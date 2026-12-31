import { createTransport as createSmtpTransport } from 'nodemailer';
import { Resend } from 'resend';
import { env } from '../config/env';
import { logger } from '../config/logger';
import { runInBackground } from '../utils/background';

export interface EmailMessage {
  to: string;
  subject: string;
  /** Plain text paragraphs. They are escaped before they go into the HTML version. */
  paragraphs: string[];
  action?: { label: string; url: string };
}

type EmailTransport = (message: EmailMessage) => Promise<void>;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderText({ paragraphs, action }: EmailMessage): string {
  const parts = [...paragraphs];
  if (action) parts.push(`${action.label}: ${action.url}`);
  return [...parts, 'FranchiseDunia'].join('\n\n');
}

export function renderHtml({ paragraphs, action }: EmailMessage): string {
  const body = paragraphs
    .map((text) => `<p style="margin:0 0 16px">${escapeHtml(text).replace(/\n/g, '<br>')}</p>`)
    .join('');
  const button = action
    ? `<p style="margin:24px 0"><a href="${escapeHtml(action.url)}" style="background:#0F4EC7;color:#ffffff;padding:12px 24px;border-radius:24px;text-decoration:none;font-weight:bold">${escapeHtml(action.label)}</a></p>`
    : '';
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#0B1F44;max-width:560px;margin:0 auto;padding:24px"><h1 style="font-size:20px;margin:0 0 20px">FranchiseDunia</h1>${body}${button}</div>`;
}

function createTransport(): EmailTransport {
  if (env.emailMode === 'resend') {
    const resend = new Resend(env.RESEND_API_KEY);
    return async (message) => {
      // The SDK reports a refused email in `error`. It does not throw.
      const { error } = await resend.emails.send({
        from: env.EMAIL_FROM,
        to: message.to,
        subject: message.subject,
        html: renderHtml(message),
        text: renderText(message),
      });
      if (error) throw new Error(`Resend refused the email: ${error.name}`);
    };
  }
  if (env.emailMode === 'smtp') {
    const smtp = createSmtpTransport({
      host: env.SMTP_HOST,
      port: 465,
      secure: true,
      // Google shows an app password in groups of four. The spaces are not part of it.
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASSWORD.replace(/\s/g, '') },
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    return async (message) => {
      await smtp.sendMail({
        from: env.EMAIL_FROM || { name: 'FranchiseDunia', address: env.SMTP_USER },
        to: message.to,
        subject: message.subject,
        html: renderHtml(message),
        text: renderText(message),
      });
    };
  }
  if (env.emailMode === 'console') {
    return async (message) => {
      process.stdout.write(
        `\n----- EMAIL (not sent, EMAIL_MODE=console) -----\nTo: ${message.to}\nSubject: ${message.subject}\n\n${renderText(message)}\n------------------------------------------------\n\n`
      );
    };
  }
  return async () => undefined;
}

let transport = createTransport();

export function setEmailTransportForTests(replacement: EmailTransport): void {
  if (env.NODE_ENV !== 'test') throw new Error('Only available in tests.');
  transport = replacement;
}

/**
 * Sends in the background. A failed email is logged without its text, because the text can hold
 * a sign-in link, and never breaks the request that caused it.
 */
export function sendEmail(message: EmailMessage): void {
  if (env.emailMode === 'off') return;
  runInBackground(
    Promise.resolve()
      .then(() => transport(message))
      .catch((err: unknown) => {
        logger.error(
          { subject: message.subject, reason: err instanceof Error ? err.message : 'unknown' },
          'Email could not be sent'
        );
      })
  );
}
