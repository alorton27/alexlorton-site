import { NextResponse, type NextRequest } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/authOptions";
import { SEED_CONTENT } from "@/lib/study/content";
import { sanitizeContent } from "@/lib/study/sanitize";
import { CONTENT_TAG, SaveError, saveStudyContent } from "@/lib/study/store";

export const dynamic = "force-dynamic";

const MAX_BODY = 256 * 1024;

/** Save and publish the Study content. Admin session required. */
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!session?.user?.email || (admin && session.user.email.toLowerCase() !== admin)) {
    return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  }

  // Same-origin only (the session cookie is SameSite=Lax, this is belt and braces).
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host && new URL(origin).host !== host) {
    return NextResponse.json({ error: "Bad origin." }, { status: 403 });
  }

  const raw = await req.text();
  if (raw.length > MAX_BODY) return NextResponse.json({ error: "That’s too much content to save at once." }, { status: 413 });

  let body: { content?: unknown; baseUpdatedAt?: unknown };
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const content = sanitizeContent(body.content, SEED_CONTENT);
  const base = typeof body.baseUpdatedAt === "string" ? body.baseUpdatedAt : null;

  try {
    const updatedAt = await saveStudyContent(content, base);
    revalidateTag(CONTENT_TAG);
    revalidatePath("/");
    return NextResponse.json({ ok: true, updatedAt, content });
  } catch (err) {
    if (err instanceof SaveError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[site-content] unexpected save error:", err);
    return NextResponse.json({ error: "Something went wrong while saving." }, { status: 500 });
  }
}
