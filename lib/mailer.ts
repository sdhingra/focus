import nodemailer from "nodemailer";

export function getTransport() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

export async function sendMail(to: string, subject: string, text: string) {
  const transport = getTransport();
  await transport.sendMail({
    from: process.env.SMTP_FROM || "Focus <no-reply@focus.local>",
    to,
    subject,
    text,
  });
}
