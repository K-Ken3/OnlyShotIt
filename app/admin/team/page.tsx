import DeleteButton from "@/components/admin/DeleteButton";
import StateForm from "@/components/admin/StateForm";
import { addTeamMemberAction, removeTeamMemberAction } from "@/lib/actions/admin";
import { requireAdmin } from "@/lib/auth";
import { one, sql } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

type TeamRow = { id: number; email: string; name: string; role: string; created_at: string };

export default async function AdminTeamPage() {
  const user = await requireAdmin();
  const [team, clientCount] = await Promise.all([
    sql<TeamRow>("SELECT id, email, name, role, created_at FROM users WHERE role IN ('admin','editor') ORDER BY created_at ASC"),
    one<{ count: string }>("SELECT count(*)::text AS count FROM users WHERE role = 'client'"),
  ]);

  return (
    <div>
      <p className="kicker">Access control</p>
      <h1 className="display mt-3 text-[clamp(2rem,4.4vw,3.6rem)] text-bone">TEAM</h1>
      <p className="mt-4 max-w-3xl text-sm leading-relaxed text-bone/60">
        Studio accounts use role-based access. <strong className="text-bone">Admins</strong> manage everything, including payments, availability, site settings, team and the audit log. <strong className="text-bone">Editors</strong> manage bookings, projects, services, testimonials and messages.
      </p>

      <div className="mt-8 grid gap-8 xl:grid-cols-12">
        <section className="border border-white/10 bg-charcoal p-5 md:p-6 xl:col-span-7">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Studio team</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="font-mono text-[0.52rem] uppercase tracking-[0.16em] text-mist">
                <tr className="border-b border-white/10">
                  <th className="py-2 pr-3 font-medium">Name</th>
                  <th className="py-2 pr-3 font-medium">Email</th>
                  <th className="py-2 pr-3 font-medium">Role</th>
                  <th className="py-2 pr-3 font-medium">Added</th>
                  <th className="py-2 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {team.map((member) => (
                  <tr key={member.id}>
                    <td className="py-3 pr-3 font-semibold text-bone">{member.name}{member.id === user.id ? " (you)" : ""}</td>
                    <td className="py-3 pr-3 text-bone/70">{member.email}</td>
                    <td className="py-3 pr-3">
                      <span className={member.role === "admin" ? "border border-ember/40 bg-ember/10 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-ember" : "border border-white/20 px-2 py-0.5 font-mono text-[0.52rem] uppercase tracking-[0.14em] text-mist"}>
                        {member.role}
                      </span>
                    </td>
                    <td className="py-3 pr-3 text-xs text-mist">{formatDate(member.created_at)}</td>
                    <td className="py-3 text-right">
                      {member.id !== user.id && (
                        <DeleteButton action={removeTeamMemberAction} id={member.id} label="Remove" message={`Remove ${member.name} from the studio team? They will lose access immediately.`} />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs text-mist">Client accounts: {clientCount?.count ?? "0"} (created by clients themselves on the login page).</p>
        </section>

        <section className="border border-white/10 bg-charcoal p-5 md:p-6 xl:col-span-5">
          <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-bone">Add a team member</h2>
          <p className="mt-2 text-xs leading-relaxed text-mist">Share the password with the new member through a private channel. They can sign in from the normal login page.</p>
          <div className="mt-5">
            <StateForm action={addTeamMemberAction} submitLabel="Create account">
              <div className="space-y-5">
                <div>
                  <label className="label" htmlFor="tm-name">Full name</label>
                  <input id="tm-name" name="name" required className="field-box" />
                </div>
                <div>
                  <label className="label" htmlFor="tm-email">Email</label>
                  <input id="tm-email" name="email" type="email" required className="field-box" />
                </div>
                <div>
                  <label className="label" htmlFor="tm-role">Role</label>
                  <select id="tm-role" name="role" className="field-box" defaultValue="editor">
                    <option value="editor">Editor — content, bookings, messages</option>
                    <option value="admin">Admin — full access</option>
                  </select>
                </div>
                <div>
                  <label className="label" htmlFor="tm-password">Temporary password (10+ characters)</label>
                  <input id="tm-password" name="password" type="password" required minLength={10} autoComplete="new-password" className="field-box" />
                </div>
              </div>
            </StateForm>
          </div>
        </section>
      </div>
    </div>
  );
}
