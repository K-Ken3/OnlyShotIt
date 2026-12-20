import DeleteButton from "@/components/admin/DeleteButton";
import { deleteMessageAction, toggleMessageReadAction } from "@/lib/actions/admin";
import { requireStaff } from "@/lib/auth";
import { sql } from "@/lib/db";
import { cn, formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

type MessageRow = {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  read: boolean;
  created_at: string;
};

export default async function AdminMessagesPage() {
  await requireStaff();
  const messages = await sql<MessageRow>("SELECT * FROM messages ORDER BY created_at DESC LIMIT 200");
  const unread = messages.filter((message) => !message.read).length;

  return (
    <div>
      <p className="kicker">Inbox</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <h1 className="display text-[clamp(2rem,4.4vw,3.6rem)] text-bone">MESSAGES</h1>
        <p className="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-mist">{unread} unread · {messages.length} total</p>
      </div>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-bone/60">
        Messages sent from the contact page. Reply directly by email, mark as read, or delete spam.
      </p>

      {messages.length === 0 ? (
        <div className="mt-8 border border-dashed border-white/15 bg-charcoal px-6 py-14 text-center text-sm text-mist">No messages yet.</div>
      ) : (
        <div className="mt-8 space-y-3">
          {messages.map((message) => (
            <article key={message.id} className={cn("border p-5", message.read ? "border-white/10 bg-charcoal" : "border-ember/40 bg-ember/[0.05]")}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-bone">
                    {!message.read && <span className="h-1.5 w-1.5 rounded-full bg-ember" aria-label="Unread" />}
                    {message.subject}
                  </p>
                  <p className="mt-1 font-mono text-[0.54rem] uppercase tracking-[0.16em] text-mist">
                    {message.name} · {message.email}{message.phone ? ` · ${message.phone}` : ""} · {formatDateTime(message.created_at)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="rounded-full border border-white/20 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/80 hover:border-ember hover:text-ember">Reply by email</a>
                  <form action={toggleMessageReadAction}>
                    <input type="hidden" name="id" value={message.id} />
                    <button type="submit" className="rounded-full border border-white/20 px-3 py-1.5 font-mono text-[0.55rem] uppercase tracking-[0.16em] text-bone/80 hover:border-ember hover:text-ember">
                      {message.read ? "Mark unread" : "Mark read"}
                    </button>
                  </form>
                  <DeleteButton action={deleteMessageAction} id={message.id} message={`Delete the message from ${message.name}?`} />
                </div>
              </div>
              <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-bone/75">{message.message}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
