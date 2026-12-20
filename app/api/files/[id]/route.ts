import { NextResponse } from "next/server";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { one } from "@/lib/db";
import { cloudUrl, isCloudStored, readUpload } from "@/lib/storage";

export const runtime = "nodejs";

type UploadRow = {
  id: number;
  booking_id: number | null;
  filename: string;
  stored_name: string;
  mime: string;
};

/** Private file endpoint: only studio staff or the client who owns the booking can read a file. */
export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in to access this file." }, { status: 401 });

  const { id } = await context.params;
  const uploadId = Number(id);
  if (!Number.isInteger(uploadId)) return NextResponse.json({ error: "Not found." }, { status: 404 });

  const upload = await one<UploadRow>("SELECT id, booking_id, filename, stored_name, mime FROM uploads WHERE id = $1", [uploadId]);
  if (!upload) return NextResponse.json({ error: "Not found." }, { status: 404 });

  let allowed = isStaff(user);
  if (!allowed && upload.booking_id) {
    const booking = await one<{ id: number }>(
      "SELECT id FROM bookings WHERE id = $1 AND (user_id = $2 OR lower(email) = lower($3))",
      [upload.booking_id, user.id, user.email],
    );
    allowed = !!booking;
  }
  if (!allowed) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  if (isCloudStored(upload.stored_name)) {
    return NextResponse.redirect(cloudUrl(upload.stored_name), 302);
  }

  try {
    const data = await readUpload(upload.stored_name);
    const url = new URL(request.url);
    const download = url.searchParams.get("download") === "1";
    const safeName = upload.filename.replace(/[^\w.\-() ]/g, "_");
    return new NextResponse(new Uint8Array(data), {
      status: 200,
      headers: {
        "Content-Type": upload.mime,
        "Content-Length": String(data.length),
        "Content-Disposition": `${download ? "attachment" : "inline"}; filename="${safeName}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "File is missing from storage." }, { status: 404 });
  }
}
