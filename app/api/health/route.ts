import { NextResponse } from "next/server";
import { databaseUrl, sql } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Deployment check. Open /api/health on the live site to see whether the database is
 * connected and migrated. It never returns secrets.
 */
export async function GET() {
  if (!databaseUrl()) {
    return NextResponse.json(
      { ok: false, database: "not configured", hint: "Set DATABASE_URL in the hosting environment, then redeploy." },
      { status: 503 },
    );
  }
  try {
    await sql("SELECT 1");
    let tables = 0;
    try {
      const rows = await sql<{ count: string }>(
        "SELECT count(*)::text AS count FROM information_schema.tables WHERE table_schema = 'public' AND table_name IN ('settings','projects','services','bookings','users')",
      );
      tables = Number(rows[0]?.count ?? 0);
    } catch {
      tables = 0;
    }
    if (tables < 5) {
      return NextResponse.json(
        { ok: false, database: "connected", schema: "missing", hint: "Run npm run db:migrate and npm run db:seed against this database." },
        { status: 503 },
      );
    }
    const settings = await sql<{ count: string }>("SELECT count(*)::text AS count FROM settings");
    return NextResponse.json({
      ok: true,
      database: "connected",
      schema: "ready",
      seeded: Number(settings[0]?.count ?? 0) > 0,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        database: "unreachable",
        error: error instanceof Error ? error.message.slice(0, 200) : "Unknown error",
        hint: "Check DATABASE_URL and that the database accepts connections from the internet.",
      },
      { status: 503 },
    );
  }
}
