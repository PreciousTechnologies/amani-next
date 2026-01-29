import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function GET() {
  console.log('🧪 SMTP Test Endpoint Called');

  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : undefined;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.MAIL_FROM || 'no-reply@localhost';

  console.log('🔧 Environment Variables Check:');
  console.log(`SMTP_HOST: ${process.env.SMTP_HOST}`);
  console.log(`SMTP_PORT: ${process.env.SMTP_PORT}`);
  console.log(`SMTP_USER: ${process.env.SMTP_USER}`);
  console.log(`SMTP_PASS: ${process.env.SMTP_PASS ? '***SET***' : 'NOT SET'}`);
  console.log(`MAIL_FROM: ${process.env.MAIL_FROM}`);

  if (!host || !port || !user || !pass) {
    console.log('❌ Missing required environment variables');
    return NextResponse.json({
      success: false,
      error: 'Missing SMTP configuration',
      envCheck: {
        SMTP_HOST: !!process.env.SMTP_HOST,
        SMTP_PORT: !!process.env.SMTP_PORT,
        SMTP_USER: !!process.env.SMTP_USER,
        SMTP_PASS: !!process.env.SMTP_PASS,
        MAIL_FROM: !!process.env.MAIL_FROM
      }
    }, { status: 400 });
  }

  try {
    console.log('📧 Creating transporter...');
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: false, // Use STARTTLS
      auth: { user, pass },
      debug: true,
      logger: true
    });

    console.log('🔌 Testing SMTP connection...');
    const testResult = await transporter.verify();

    console.log('✅ SMTP connection test successful');
    console.log('Test result:', testResult);

    return NextResponse.json({
      success: true,
      message: 'SMTP connection successful',
      config: {
        host,
        port,
        user: `${user.substring(0, 3)}***`,
        passLength: pass.length,
        from
      },
      testResult
    });

  } catch (error: any) {
    console.error('❌ SMTP test failed:', error.message);
    console.error('Full error details:', error);

    return NextResponse.json({
      success: false,
      error: error.message,
      code: error.code,
      command: error.command,
      response: error.response,
      responseCode: error.responseCode
    }, { status: 500 });
  }
}
