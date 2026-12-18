import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Force Node.js runtime (Nodemailer doesn't work on the Edge runtime)
export const runtime = "nodejs";

type Body = {
  name?: string; // home-page Study form sends a single name field
  firstName?: string;
  lastName?: string;
  email?: string;
  subject?: string;
  message?: string;
  company?: string; // honeypot
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;

    // Honeypot: if filled, likely a bot
    if (body.company && body.company.trim() !== "") {
      return NextResponse.json({ ok: true }, { status: 200 });
    }

    // Accept either { firstName, lastName, subject } (/contact page)
    // or { name } with no subject (home-page Study form).
    const fullName = body.name?.trim();
    const firstName = body.firstName?.trim() || fullName;
    const lastName = body.lastName?.trim() || (fullName ? "" : undefined);
    const fromEmail = body.email?.trim();
    const subject = body.subject?.trim() || (fullName ? "Note from alexlorton.com" : undefined);
    const message = body.message?.trim();

    if (!firstName || lastName === undefined || !fromEmail || !subject || !message) {
      return NextResponse.json({ error: "Missing required fields." }, { status: 400 });
    }

    // Env vars
    const user = process.env.GMAIL_USER;           // your Gmail address (sender)
    const pass = process.env.GMAIL_APP_PASSWORD;   // Gmail App Password (not your normal password)
    const to   = process.env.TO_EMAIL || "alorton@gmail.com";

    if (!user || !pass) {
      return NextResponse.json({ error: "Email is not configured." }, { status: 500 });
    }

    const senderName = [firstName, lastName].filter(Boolean).join(" ");

    // Create transporter
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: { user, pass },
    });

    // IMPORTANT: Use your own mailbox in "from" for DMARC alignment; put the visitor in replyTo
    const info = await transporter.sendMail({
      from: `"Alex Lorton Site" <${user}>`,
      to: to,
      subject: `[Contact] ${subject} — ${senderName}`,
      text: `From: ${senderName} <${fromEmail}>\n\n${message}`,
      html: `
        <p><strong>From:</strong> ${escapeHtml(senderName)} &lt;${escapeHtml(fromEmail)}&gt;</p>
        <p><strong>Subject:</strong> ${escapeHtml(subject)}</p>
        <hr />
        <pre style="white-space:pre-wrap;font-family:inherit">${escapeHtml(message)}</pre>
      `,
      replyTo: `${senderName} <${fromEmail}>`,
    });

    // Optionally log the messageId
    // console.log("Message sent", info.messageId);

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    // console.error(err);
    return NextResponse.json({ error: "Failed to send message." }, { status: 500 });
  }
}

// Simple HTML escape for safety
function escapeHtml(s?: string) {
  if (!s) return "";
  return s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}