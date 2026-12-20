import { requireAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

type AuditRow = {
  id: number;
  actor_email: string;
  action: string;
  entity: string;
  entity_id: string;
  meta: Record<string, unknown>;
  created_at: string;
};

export default async function AdminAuditPage() {
  await requireAdmin();
  const logs = await sql<AuditRow>(
    "SELECT id, actor_email, action, entity, entity_id, meta, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 150",
  );

  return (
    <div>
      <p className="kicker">Security</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">AUDIT LOG</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        Sensitive administration actions are recorded here: logins, booking decisions, payments, settings, availability and content changes. Newest first, last 150 entries.
      </p>

      {logs.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">No audit entries yet.</div>
      ) : (
        <div className="mt-8 overflow-x-auto border border-white/10">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-charcoal font-mono text-[0.52rem] uppercase tracking-[0.16em] text-mist">
              <tr>
                <th className="px-4 py-3 font-medium">When</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Entity</th>
                <th className="px-4 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/8">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[0.62rem] text-mist">{formatDateTime(log.created_at)}</td>
                  <td className="px-4 py-3 text-bone/80">{log.actor_email}</td>
                  <td className="px-4 py-3 font-mono text-[0.66rem] text-ember">{log.action}</td>
                  <td className="px-4 py-3 font-mono text-[0.66rem] text-bone/70">{log.entity}{log.entity_id ? ` #${log.entity_id}` : ""}</td>
                  <td className="max-w-[320px] truncate px-4 py-3 font-mono text-[0.62rem] text-mist">{Object.keys(log.meta ?? {}).length ? JSON.stringify(log.meta) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
