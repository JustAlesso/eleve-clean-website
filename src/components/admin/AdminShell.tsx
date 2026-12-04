"use client";
import { useEffect, useState } from "react";
import { adminAuth, DEMO_ADMIN } from "@/lib/api";
import { LIVE } from "@/lib/mode";
import { site } from "@/config/site";
import { go } from "@/lib/nav";

const tabs = [
  { href: "/admin/", label: "Today", icon: "M3 12l9-8 9 8M5 10v10h14V10" },
  { href: "/admin/calendar/", label: "Calendar", icon: "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18" },
  { href: "/admin/bookings/", label: "Bookings", icon: "M9 5h11M9 12h11M9 19h11M4 5h.01M4 12h.01M4 19h.01" },
  { href: "/admin/quotes/", label: "Quotes", icon: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4" },
  { href: "/admin/more/", label: "More", icon: "M5 12h.01M12 12h.01M19 12h.01" },
];
const more = [
  { href: "/admin/customers/", label: "Customers" },
  { href: "/admin/messages/", label: "Messages" },
  { href: "/admin/settings/", label: "Hours & availability" },
  { href: "/admin/prices/", label: "Prices" },
];

export default function AdminShell({ title, children, back }: { title: string; children: React.ReactNode; back?: string }) {
  const [who, setWho] = useState<{ email: string } | null | undefined>(undefined);
  const [path, setPath] = useState("");
  useEffect(() => {
    adminAuth.current().then(setWho);
    setPath(window.location.pathname.replace(/index\.html$/, ""));
  }, []);
  if (who === undefined) return <div className="flex min-h-screen items-center justify-center text-muted">Loading…</div>;
  if (!who) return <Login onDone={() => adminAuth.current().then(setWho)} />;
  const isOn = (href: string) => (href === "/admin/" ? /\/admin\/?$/.test(path) : path.endsWith(href.replace(/\/$/, "")) || path.includes(href)) || (href === "/admin/more/" && more.some((m) => path.includes(m.href)));

  return (
    <div className="min-h-screen bg-[#f4f7f5] pb-24 lg:pb-0 lg:pl-60">
      {!LIVE && <div className="bg-citrus px-4 py-1.5 text-center text-xs font-semibold text-ink">Demo dashboard with sample data, saved in this browser only.</div>}
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col bg-brand-dark p-4 text-white lg:flex">
        <a href="/admin/" className="mb-6 font-display text-xl font-black tracking-wide">ÉLEVÉ <span className="text-sm font-semibold text-white/70">Admin</span></a>
        {[...tabs.filter((t) => t.href !== "/admin/more/"), ...more].map((t) => (
          <a key={t.href} href={t.href} className={`rounded-lg px-3 py-2.5 font-semibold ${isOn(t.href) ? "bg-white/15" : "text-white/80 hover:bg-white/10"}`}>{t.label}</a>
        ))}
        <div className="mt-auto space-y-2 text-sm text-white/70">
          <a href="/" className="block hover:text-white">View website ↗</a>
          <button onClick={() => adminAuth.signOut().then(() => setWho(null))} className="hover:text-white">Sign out</button>
        </div>
      </aside>
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-3 px-4">
          {back && <a href={back} className="-ml-2 rounded-lg px-2 py-1 text-2xl text-brand-dark" aria-label="Back">‹</a>}
          <h1 className="truncate font-display text-xl font-extrabold">{title}</h1>
          <span className="ml-auto truncate text-xs text-muted lg:hidden">{site.shortName}</span>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-4 sm:py-6">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-ink/10 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Admin">
        {tabs.map((t) => (
          <a key={t.href} href={t.href} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-bold ${isOn(t.href) ? "text-brand" : "text-ink/55"}`}>
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.icon} /></svg>
            {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}

export function MoreMenu() {
  return (
    <div className="space-y-2">
      {more.map((m) => <a key={m.href} href={m.href} className="flex items-center justify-between rounded-xl border border-ink/10 bg-white p-4 text-lg font-semibold">{m.label}<span className="text-muted">›</span></a>)}
      <a href="/" className="flex items-center justify-between rounded-xl border border-ink/10 bg-white p-4 text-lg font-semibold">View website<span className="text-muted">↗</span></a>
      <button onClick={() => adminAuth.signOut().then(() => location.reload())} className="w-full rounded-xl border border-ink/10 bg-white p-4 text-left text-lg font-semibold text-red-800">Sign out</button>
      {!LIVE && <button onClick={() => { adminAuth.resetDemo(); go("/admin/"); }} className="w-full rounded-xl border border-dashed border-ink/20 p-4 text-left text-muted">Reset demo data</button>}
    </div>
  );
}

function Login({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState(LIVE ? "" : DEMO_ADMIN.email);
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="flex min-h-screen items-center justify-center bg-brand-light p-4">
      <form className="w-full max-w-sm rounded-3xl bg-white p-6 shadow-xl" onSubmit={async (e) => { e.preventDefault(); setBusy(true); const m = await adminAuth.signIn(email, pw); setBusy(false); if (m) setErr(m); else onDone(); }}>
        <p className="font-display text-2xl font-black tracking-wide">ÉLEVÉ</p>
        <h1 className="mt-1 font-display text-xl font-extrabold">Admin sign in</h1>
        {!LIVE && <p className="mt-3 rounded-lg bg-citrus/40 px-3 py-2 text-sm">Demo dashboard: the password is <strong>demo</strong>. Your real dashboard will use your own secure login.</p>}
        <label className="label mt-4" htmlFor="a-email">Email</label>
        <input id="a-email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label mt-3" htmlFor="a-pw">Password</label>
        <input id="a-pw" type="password" autoComplete="current-password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} />
        {err && <p className="mt-3 text-sm font-medium text-red-700">{err}</p>}
        <button className="btn-brand mt-5 w-full disabled:opacity-60" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}
