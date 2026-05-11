import nodemailer from 'nodemailer';

export const emailTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD
  }
});

export async function sendEmail(to: string, subject: string, html: string) {
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    console.log(`Email skipped because SMTP is not configured: ${subject}`);
    return;
  }

  try {
    await emailTransporter.sendMail({
      from: process.env.GMAIL_USER,
      to,
      subject,
      html
    });
  } catch (error) {
    console.error('Email failed but request will continue:', error);
  }
}
