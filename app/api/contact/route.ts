import nodemailer from 'nodemailer';
import { NextResponse } from 'next/server';

type ContactBody = {
  firstName: string;
  lastName: string;
  email: string;
  message: string;
};

export async function POST(req: Request) {
  try {
    const body: ContactBody = await req.json();

    const { firstName, lastName, email, message } = body;

    if (!firstName || !email || !message) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Read SMTP config and admin email from environment
    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT || 587);
    const user = process.env.SMTP_USER;
    // allow alternate variable name used in your .env: SMTP_PASSWORD
    const pass = process.env.SMTP_PASS || process.env.SMTP_PASSWORD;
    // allow alternate admin/contact email key used in your .env: CONTACT_EMAIL
    const adminEmail = process.env.ADMIN_EMAIL || process.env.CONTACT_EMAIL;
    const secureFlag = process.env.SMTP_SECURE;

    if (!host || !user || !pass || !adminEmail) {
      console.error('Missing SMTP config', { host: Boolean(host), user: Boolean(user), pass: Boolean(pass), adminEmail: Boolean(adminEmail) });
      return NextResponse.json({ error: 'Email server not configured' }, { status: 500 });
    }

    const secure = secureFlag ? secureFlag === 'true' || secureFlag === '1' : port === 465;

    // Configure transporter more explicitly to avoid SSL version mismatch (STARTTLS vs SSL)
    const transporterOptions: any = {
      host,
      port,
      secure,
      auth: { user, pass },
    };

    // If using port 587 (submission) prefer STARTTLS (secure=false, requireTLS=true)
    if (port === 587 && !secure) {
      transporterOptions.requireTLS = true;
      // some providers may need tls options; set rejectUnauthorized to true by default
      transporterOptions.tls = transporterOptions.tls || { rejectUnauthorized: true };
    }

    console.log('Creating transporter with options:', { host, port, secure, requireTLS: transporterOptions.requireTLS });

    const transporter = nodemailer.createTransport(transporterOptions);

    // Log a bit of non-sensitive info for debugging
    console.log('Contact API received:', { firstName, lastName, email });
    console.log('SMTP host:', host, 'port:', port, 'userSet:', Boolean(user), 'adminEmailSet:', Boolean(adminEmail));

    try {
      await transporter.verify();
      console.log('SMTP transporter verified');
    } catch (vErr) {
      console.error('SMTP verify failed', vErr);
      // continue to attempt sendMail; it will likely fail as well
    }

    const mailOptions = {
      from: `${firstName} ${lastName} <${email}>`,
      to: adminEmail,
      subject: `Contact form message from ${firstName} ${lastName}`,
      text: `Name: ${firstName} ${lastName}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${firstName} ${lastName}</p><p><strong>Email:</strong> ${email}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, '<br/>')}</p>`,
    };

  const info = await transporter.sendMail(mailOptions);
  console.log('sendMail info:', info);

  return NextResponse.json({ ok: true, info });
  } catch (err: any) {
    console.error('Contact API error', err);
    return NextResponse.json({ error: err?.message || 'Internal error' }, { status: 500 });
  }
}
