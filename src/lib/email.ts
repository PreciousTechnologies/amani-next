import nodemailer from 'nodemailer';

export type MailResult = { success: true } | { success: false; error: string };

export async function sendPasswordResetOTP(to: string, otp: string): Promise<MailResult> {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM || 'no-reply@localhost';

  console.log('🔧 SMTP Configuration Check:');
  console.log(`Host: ${host}`);
  console.log(`Port: ${port}`);
  console.log(`User: ${user}`);
  console.log(`Pass Length: ${pass?.length || 0} characters`);
  console.log(`From: ${from}`);
  console.log(`Pass Preview: ${pass?.substring(0, 4)}****`);

  if (!host || !port || !user || !pass) {
    console.error('❌ Missing SMTP configuration');
    return { success: false, error: 'SMTP is not configured. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM.' };
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: false, // Use TLS, not SSL
    auth: { user, pass },
    tls: {
      ciphers: 'SSLv3'
    }
  });

  // Test the connection first
  try {
    console.log('🔌 Testing SMTP connection...');
    await transporter.verify();
    console.log('✅ SMTP connection successful');
  } catch (verifyError: any) {
    console.error('❌ SMTP connection failed:', verifyError.message);
    return { success: false, error: `SMTP Connection Failed: ${verifyError.message}` };
  }

  const html = getOTPResetTemplate(otp);

  try {
    console.log(`📧 Sending OTP email to: ${to}`);
    const result = await transporter.sendMail({
      from,
      to,
      subject: 'Password Reset OTP - Amani Area Church',
      html,
    });
    console.log('✅ Email sent successfully:', result.messageId);
    return { success: true };
  } catch (err: any) {
    console.error('❌ Email send failed:', err.message);
    console.error('Full error details:', err);
    return { success: false, error: err?.message || 'Failed to send email' };
  }
}

function getOTPResetTemplate(otp: string): string {
  return `
  <div style="font-family:Arial, sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#111">
    <h2 style="margin:0 0 16px">Password Reset Code</h2>
    <p style="margin:0 0 16px">We received a request to reset your password. Use the code below to verify your identity and set a new password.</p>
    <div style="background:#f8f9fa;padding:20px;border-radius:8px;text-align:center;margin:20px 0">
      <h3 style="margin:0 0 10px;color:#333;font-size:18px">Your Verification Code</h3>
      <div style="font-size:32px;font-weight:bold;color:#4f46e5;letter-spacing:4px">${otp}</div>
    </div>
    <p style="margin:0 0 16px;color:#666">This code will expire in 10 minutes for security reasons.</p>
    <p style="margin:0 0 8px">If you didn't request this password reset, you can safely ignore this email.</p>
    <p style="margin-top:24px;color:#666;font-size:12px">Amani Area Church Management System</p>
  </div>`;
}
