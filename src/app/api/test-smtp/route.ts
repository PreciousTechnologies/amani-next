import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function GET() {
  try {
    const host = process.env.SMTP_HOST;
    const port = process.env.SMTP_PORT ? parseInt(process.env.SMTP_PORT) : undefined;
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;
    const from = process.env.MAIL_FROM || 'no-reply@localhost';

    console.log('🧪 Testing SMTP Configuration:');
    console.log(`Host: ${host}`);
    console.log(`Port: ${port}`);
    console.log(`User: ${user}`);
    console.log(`Pass Length: ${pass?.length || 0} characters`);
    console.log(`From: ${from}`);

    if (!host || !port || !user || !pass) {
      return NextResponse.json({
        success: false,
        error: 'Missing SMTP configuration',
        config: {
          host: !!host,
          port: !!port,
          user: !!user,
          pass: !!pass
        }
      }, { status: 400 });
    }

    // Create transporter with detailed configuration
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure: false, // Use STARTTLS
      auth: { user, pass },
      tls: {
        rejectUnauthorized: false // For testing
      },
      debug: true,
      logger: true
    });

    // Test the connection
    console.log('🔌 Testing SMTP connection...');
    const testResult = await transporter.verify();

    console.log('✅ SMTP connection test successful');

    return NextResponse.json({
      success: true,
      message: 'SMTP connection successful',
      config: {
        host,
        port,
        user: user ? `${user.substring(0, 3)}***` : 'undefined',
        passLength: pass?.length || 0,
        from
      },
      testResult
    });

  } catch (error: any) {
    console.error('❌ SMTP test failed:', error.message);
    console.error('Full error:', error);

    return NextResponse.json({
      success: false,
      error: error.message,
      code: error.code,
      command: error.command,
      details: error.toString()
    }, { status: 500 });
  }
}
