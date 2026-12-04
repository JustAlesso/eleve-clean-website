"use client";
import AdminShell from "@/components/admin/AdminShell";
import { Badge, Card, ContactButtons, Empty, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { fmtDate, fmtTime } from "@/lib/time";

export default function MessagesPage() {
  const { data, reload } = useLoad(async () => { const r = adminRepo(); const [m, cfg] = await Promise.all([r.listMessages(), r.getConfig()]); return { m: m.sort((a, b) => Number(a.handled) - Number(b.handled) || b.createdAt.localeCompare(a.createdAt)), tz: cfg.schedule.timezone }; });
  return (
    <AdminShell title="Messages" back="/admin/more/">
      {!data ? <p className="text-muted">Loading…</p> : data.m.length ? (
        <div className="space-y-3">{data.m.map((m) => (
          <Card key={m.id} className={m.handled ? "opacity-60" : ""}>
            <div className="flex flex-wrap items-center justify-between gap-2"><p className="font-bold">{m.name}</p><div className="flex gap-1">{m.callback && <Badge label="Wants a call back" cls="bg-citrus text-ink" />}{m.handled && <Badge label="Done" cls="bg-ink/10 text-ink" />}</div></div>
            <p className="text-xs text-muted">{fmtDate(m.createdAt, data.tz)} {fmtTime(m.createdAt, data.tz)} · {m.email}{m.phone && ` · ${m.phone}`}</p>
            <p className="mt-2 whitespace-pre-wrap">{m.body}</p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              {m.phone ? <ContactButtons phone={m.phone} email={m.email} name={m.name} /> : <a className="btn min-h-[40px] border-2 border-ink/20 px-4 text-sm" href={`mailto:${m.email}`}>Email</a>}
              <button className="btn min-h-[40px] border-2 border-ink/20 px-4 text-sm" onClick={async () => { await adminRepo().updateMessage(m.id, { handled: !m.handled }); reload(); }}>{m.handled ? "Mark not done" : "Mark done"}</button>
            </div>
          </Card>))}</div>
      ) : <Empty>No messages yet.</Empty>}
    </AdminShell>
  );
}
