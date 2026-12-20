import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Pool } from "pg";

async function main() {
  const connectionString = process.env.DATABASE_URL ?? "postgresql://postgres:postgres@127.0.0.1:5432/on1y";
  const pool = new Pool({ connectionString });
  const schema = readFileSync(join(process.cwd(), "db", "schema.sql"), "utf8");
  await pool.query(schema);
  await pool.end();
  console.log("Schema applied.");
}

main().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
