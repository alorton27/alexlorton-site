import { createHash, timingSafeEqual } from "node:crypto";
import bcrypt from "bcryptjs";
import type { NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";

/**
 * Single-admin sign-in.
 *   ADMIN_EMAIL           the admin's email
 *   ADMIN_PASSWORD_HASH   bcrypt hash (preferred; make one with `npm run hash-password`)
 *   ADMIN_PASSWORD        plain password (legacy; used only when no hash is set)
 */

const sameText = (a: string, b: string) =>
  timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());

// Failed sign-ins per client, per server instance. Serverless instances don't share
// this, so it slows down guessing rather than stopping it outright.
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILS = 5;
const fails = new Map<string, { n: number; until: number }>();

function clientKey(headers: Record<string, unknown> | undefined): string {
  const fwd = headers?.["x-forwarded-for"];
  const ip = (Array.isArray(fwd) ? fwd[0] : typeof fwd === "string" ? fwd : "").split(",")[0].trim();
  return ip || "unknown";
}

async function passwordOk(given: string): Promise<boolean> {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  if (hash) return bcrypt.compare(given, hash);
  const plain = process.env.ADMIN_PASSWORD;
  return Boolean(plain) && sameText(given, plain!);
}

export const authOptions: NextAuthOptions = {
  providers: [
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        const key = clientKey(req?.headers as Record<string, unknown> | undefined);
        const now = Date.now();
        const rec = fails.get(key);
        if (rec && rec.until > now && rec.n >= MAX_FAILS) {
          throw new Error("Too many attempts. Try again in 15 minutes.");
        }

        const adminEmail = process.env.ADMIN_EMAIL ?? "";
        const email = (credentials?.email ?? "").trim().toLowerCase();
        const password = credentials?.password ?? "";
        // Always run the password check so a wrong email takes as long as a wrong password.
        const passOk = await passwordOk(password);
        const emailOk = Boolean(adminEmail) && sameText(email, adminEmail.toLowerCase());

        if (emailOk && passOk) {
          fails.delete(key);
          return { id: "admin-1", name: "Alex", email: adminEmail };
        }

        const next = rec && rec.until > now ? { n: rec.n + 1, until: rec.until } : { n: 1, until: now + WINDOW_MS };
        fails.set(key, next);
        if (fails.size > 5000) fails.clear();
        await new Promise((r) => setTimeout(r, 400));
        return null;
      },
    }),
  ],
  session: { strategy: "jwt", maxAge: 7 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/login" },
};
