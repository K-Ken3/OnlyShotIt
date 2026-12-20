import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";

function sslOption(connectionString: string) {
  if (/sslmode=(require|verify-ca|verify-full)/i.test(connectionString)) return { rejectUnauthorized: false };
  try {
    const host = new URL(connectionString).hostname;
    if (!["localhost", "127.0.0.1", "::1", "host.docker.internal"].includes(host)) return { rejectUnauthorized: false };
  } catch {
    // Not a URL; no SSL override.
  }
  return undefined;
}

async function main() {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/on1y";
  const pool = new Pool({ connectionString, ssl: sslOption(connectionString) });
  const schema = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
  await pool.query(schema);
  await pool.end();
  console.log("Schema applied.");
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
