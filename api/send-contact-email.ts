import type { VercelRequest, VercelResponse } from "@vercel/node";
import nodemailer from "nodemailer";

const defaultRecipient = "hussain.ali@power2go.energy";
const recentRequests = new Map<string, number>();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ContactFormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getContactData(value: unknown): ContactFormData | null {
  if (!isRecord(value)) return null;
  const { name, email, phone, subject, message } = value;
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof phone !== "string" ||
    typeof subject !== "string" ||
    typeof message !== "string"
  ) {
    return null;
  }

  const data = {
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    subject: subject.trim().replace(/[\r\n]+/g, " "),
    message: message.trim(),
  };
  if (
    !data.name ||
    !emailPattern.test(data.email) ||
    !data.subject ||
    !data.message ||
    data.name.length > 200 ||
    data.email.length > 254 ||
    data.phone.length > 80 ||
    data.subject.length > 200 ||
    data.message.length > 10_000
  ) {
    return null;
  }
  return data;
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  for (const [key, timestamp] of recentRequests) {
    if (now - timestamp > 60_000) recentRequests.delete(key);
  }
  const previous = recentRequests.get(ip);
  if (previous && now - previous < 30_000) return true;
  recentRequests.set(ip, now);
  return false;
}

function getRecipient(): string {
  const recipient = process.env.CONTACT_NOTIFICATION_EMAIL?.trim() || defaultRecipient;
  if (!emailPattern.test(recipient)) {
    throw new Error("CONTACT_NOTIFICATION_EMAIL must be a valid email address.");
  }
  return recipient;
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse,
): Promise<void> {
  response.setHeader("Cache-Control", "no-store");
  if (request.method !== "POST") {
    response.setHeader("Allow", "POST");
    response.status(405).json({ error: "Only POST requests are supported." });
    return;
  }

  const forwardedFor = request.headers["x-forwarded-for"];
  const ip =
    (typeof forwardedFor === "string" ? forwardedFor.split(",")[0]?.trim() : "") ||
    request.socket.remoteAddress ||
    "unknown";
  if (isRateLimited(ip)) {
    response.status(429).json({ error: "Please wait before sending another message." });
    return;
  }

  const form = getContactData(request.body);
  if (!form) {
    response.status(400).json({ error: "Please check the contact form fields and try again." });
    return;
  }

  const smtpEmail = process.env.SMTP_EMAIL?.trim();
  const smtpAppPassword = process.env.SMTP_APP_PASSWORD?.replace(/\s/g, "");
  if (!smtpEmail || !smtpAppPassword) {
    response.status(503).json({
      error: "Email service is not configured. Add SMTP_EMAIL and SMTP_APP_PASSWORD in Vercel Environment Variables.",
    });
    return;
  }
  if (!emailPattern.test(smtpEmail)) {
    response.status(503).json({ error: "SMTP_EMAIL must be a valid email address." });
    return;
  }

  try {
    const recipient = getRecipient();
    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: smtpEmail, pass: smtpAppPassword },
      connectionTimeout: 15_000,
      greetingTimeout: 10_000,
      socketTimeout: 20_000,
    });
    await transporter.sendMail({
      from: smtpEmail,
      to: recipient,
      replyTo: form.email,
      subject: `Website contact: ${form.subject}`,
      text: [
        "A new message was submitted through the Power2Go website.",
        "",
        `Name: ${form.name}`,
        `Email: ${form.email}`,
        `Phone: ${form.phone || "Not provided"}`,
        `Subject: ${form.subject}`,
        "",
        "Message:",
        form.message,
      ].join("\n"),
    });
    response.status(200).json({ success: true });
  } catch (error) {
    console.error("Contact notification email failed:", error);
    response.status(502).json({
      error: error instanceof Error ? error.message : "The notification email could not be sent.",
    });
  }
}
