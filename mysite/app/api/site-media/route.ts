import { NextResponse, type NextRequest } from "next/server";
import { adminOnly } from "@/lib/study/admin-guard";
import { SaveError, uploadMedia } from "@/lib/study/store";

export const dynamic = "force-dynamic";

const MAX_BYTES = 5 * 1024 * 1024;

/** Recognise the image by its first bytes rather than trusting the browser's label. */
function sniff(b: Uint8Array): { type: string; ext: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { type: "image/jpeg", ext: "jpg" };
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { type: "image/png", ext: "png" };
  const riff = String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP";
  if (riff) return { type: "image/webp", ext: "webp" };
  return null;
}

/** Upload one photo for a widget. Admin session required. Returns { url }. */
export async function POST(req: NextRequest) {
  const denied = await adminOnly(req);
  if (denied) return denied;

  let file: File | null = null;
  try {
    const form = await req.formData();
    const f = form.get("file");
    file = f instanceof File ? f : null;
  } catch {
    /* fall through */
  }
  if (!file) return NextResponse.json({ error: "No photo received." }, { status: 400 });
  if (file.size > MAX_BYTES) return NextResponse.json({ error: "That photo is over 5 MB." }, { status: 413 });

  const bytes = await file.arrayBuffer();
  const kind = sniff(new Uint8Array(bytes.slice(0, 12)));
  if (!kind) return NextResponse.json({ error: "Use a JPEG, PNG or WebP photo." }, { status: 415 });

  try {
    const url = await uploadMedia(bytes, kind.type, kind.ext);
    return NextResponse.json({ url });
  } catch (err) {
    if (err instanceof SaveError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[site-media] unexpected upload error:", err);
    return NextResponse.json({ error: "Something went wrong while uploading." }, { status: 500 });
  }
}
