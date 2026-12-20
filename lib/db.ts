import { Pool, type QueryResultRow } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var __on1yPool: Pool | undefined;
}

/**
 * Resolves the database connection string from the common environment variable names
 * used by Vercel database integrations (Neon, Vercel Postgres, Supabase).
 */
export function databaseUrl(): string | undefined {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    undefined
  );
}

function needsSsl(connectionString: string): boolean {
  if (/sslmode=(require|verify-ca|verify-full)/i.test(connectionString)) return true;
  try {
    const host = new URL(connectionString).hostname;
    return !["localhost", "127.0.0.1", "::1", "host.docker.internal"].includes(host);
  } catch {
    return false;
  }
}

export function getPool(): Pool {
  if (!global.__on1yPool) {
    const connectionString = databaseUrl();
    if (!connectionString) throw new Error("DATABASE_URL is not set");
    global.__on1yPool = new Pool({
      connectionString,
      max: 8,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 10_000,
      ssl: needsSsl(connectionString) ? { rejectUnauthorized: false } : undefined,
    });
    // A pool-level error (for example a dropped serverless connection) must not crash the process.
    global.__on1yPool.on("error", (error) => {
      console.error("Postgres pool error:", error.message);
      global.__on1yPool = undefined;
    });
  }
  return global.__on1yPool;
}

export async function sql<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const result = await getPool().query<T>(text, params);
  return result.rows;
}

export async function one<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T | null> {
  const rows = await sql<T>(text, params);
  return rows[0] ?? null;
}

export async function tx<T>(fn: (client: import("pg").PoolClient) => Promise<T>): Promise<T> {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}
