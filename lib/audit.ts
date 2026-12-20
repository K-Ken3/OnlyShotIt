import "server-only";
import { sql } from "./db";
import type { User } from "./types";

export async function logAudit(
  actor: Pick<User, "id" | "email"> | null,
  action: string,
  entity = "",
  entityId: string | number = "",
  meta: Record<string, unknown> = {},
): Promise<void> {
  try {
    await sql(
      `INSERT INTO audit_logs (actor_id, actor_email, action, entity, entity_id, meta)
       VALUES ($1, $2, $3, $4, $5, $6::jsonb)`,
      [actor?.id ?? null, actor?.email ?? "system", action, entity, String(entityId), JSON.stringify(meta)],
    );
  } catch {
    // Audit logging must never break the main flow.
  }
}
