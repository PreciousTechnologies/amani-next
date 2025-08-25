import nodemailer from 'nodemailer';

export type MailResult = { success: true } | { success: false; error: string };

export async function sendPasswordResetEmail(to: string, resetUrl: string): Promise<MailResult> {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM || 'no-reply@localhost';

  if (!host || !port || !user || !pass) {
    return { success: false, error: 'SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  const html = getResetTemplate(resetUrl);

  try {
    await transporter.sendMail({
      from,
      to,
      subject: 'Reset your password',
      html,
    });
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Failed to send email' };
  }
}

function getResetTemplate(resetUrl: string): string {
  return `
  <div style="font-family:Arial, sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#111">
    <h2 style="margin:0 0 16px">Password reset request</h2>
    <p style="margin:0 0 16px">We received a request to reset your password. Click the button below to set a new password. This link will expire in 1 hour.</p>
    <p style="margin:0 0 24px"><a href="${resetUrl}" style="display:inline-block;background:#4f46e5;color:#fff;text-decoration:none;padding:12px 16px;border-radius:8px">Reset Password</a></p>
    <p style="margin:0 0 8px">If the button doesn't work, copy and paste this URL into your browser:</p>
    <p style="word-break:break-all;color:#555"><a href="${resetUrl}">${resetUrl}</a></p>
    <p style="margin-top:24px;color:#666;font-size:12px">If you didn't request this, you can safely ignore this email.</p>
  </div>`;
}
