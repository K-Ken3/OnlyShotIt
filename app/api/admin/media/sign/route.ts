import { NextResponse } from "next/server";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { cloudinaryConfigured, signClientUpload } from "@/lib/storage";

export const runtime = "nodejs";

const ALLOWED_FOLDERS = ["on1y/reels", "on1y/projects", "on1y/services", "on1y/pages", "on1y/testimonials", "on1y/about"];

/** Returns a signed request so a staff member's browser can upload media directly to Cloudinary. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!isStaff(user)) {
    return NextResponse.json({ error: "Not allowed." }, { status: 401 });
  }
  if (!cloudinaryConfigured()) {
    return NextResponse.json(
      { error: "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET to enable uploads." },
      { status: 503 },
    );
  }
  let folder = "on1y/reels";
  try {
    const body = (await request.json()) as { folder?: string };
    if (body.folder && ALLOWED_FOLDERS.includes(body.folder)) folder = body.folder;
  } catch {
    // Use the default folder.
  }
  const signed = signClientUpload(folder);
  if (!signed) return NextResponse.json({ error: "Cloudinary is not configured." }, { status: 503 });
  return NextResponse.json(signed);
}
