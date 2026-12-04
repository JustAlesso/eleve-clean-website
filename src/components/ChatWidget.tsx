"use client";
// Floating "Ask us" chat helper. Talks to /api/chat (server side).
// Look & feel: change the class names in `ui` below. Colors come from the
// Tailwind theme (brand / citrus / ink), so a brand restyle carries over.
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { toPieces } from "@/lib/chat/format";
import { ChatIcon, CloseIcon } from "./Icons";

const ui = {
  // sits above the phone action bar on mobile
  launcher: "fixed right-4 bottom-[92px] md:bottom-6 md:right-6 z-50 flex items-center gap-2 rounded-full bg-brand p-3.5 md:px-4 md:py-3 font-bold text-white shadow-lg hover:bg-brand-dark focus:outline-none focus-visible:ring-4 focus-visible:ring-citrus",
  panel: "fixed inset-x-3 bottom-[92px] md:inset-x-auto md:right-6 md:bottom-6 z-50 flex max-h-[min(560px,calc(100dvh-120px))] flex-col overflow-hidden rounded-2xl border border-brand/15 bg-white shadow-2xl md:w-[380px]",
  header: "flex items-center justify-between bg-brand px-4 py-3 text-white",
  title: "font-bold",
  subtitle: "text-xs text-white/80",
  close: "rounded-full p-1 hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-citrus",
  list: "flex-1 space-y-3 overflow-y-auto px-4 py-4 text-sm",
  bot: "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-brand-light px-3 py-2 text-ink",
  me: "ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-brand px-3 py-2 text-white",
  link: "font-semibold text-brand underline underline-offset-2",
  chips: "flex flex-wrap gap-2 px-4 pb-2",
  chip: "rounded-full border border-brand/30 px-3 py-1 text-xs font-semibold text-brand hover:bg-brand-light",
  form: "flex gap-2 border-t border-brand/10 p-3",
  input: "min-w-0 flex-1 rounded-xl border border-brand/20 px-3 py-2 text-base md:text-sm focus:border-brand focus:outline-none",
  send: "rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white disabled:opacity-50",
  note: "px-4 pb-2 text-[11px] text-muted",
};

type Msg = { role: "user" | "assistant"; content: string };
const GREETING: Msg = { role: "assistant", content: `Hi! I'm the ${site.shortName} assistant. Ask me about our cleaning services, the areas we serve, or how booking works.` };
const STARTERS = ["How much does a clean cost?", "Do you clean offices?", "Which towns do you serve?"];
const MAX_CHARS = 600;
const STORE = "eleve-chat";

function Reply({ text }: { text: string }) {
  return <>{toPieces(text).map((p, i) => (p.href ? <a key={i} href={p.href} className={ui.link}>{p.text}</a> : <span key={i}>{p.text}</span>))}</>;
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // keep the conversation while the visitor moves between pages
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORE) ?? "null");
      if (saved?.msgs?.length) { setMsgs(saved.msgs); setOpen(Boolean(saved.open)); }
    } catch { /* ignore */ }
  }, []);
  useEffect(() => {
    try { sessionStorage.setItem(STORE, JSON.stringify({ msgs: msgs.slice(-30), open })); } catch { /* ignore */ }
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [msgs, open, busy]);
  useEffect(() => { if (open) inputRef.current?.focus(); }, [open]);

  async function send(text: string) {
    const q = text.trim().slice(0, MAX_CHARS);
    if (!q || busy) return;
    const next = [...msgs, { role: "user" as const, content: q }];
    setMsgs(next);
    setDraft("");
    setBusy(true);
    let answer = `Sorry, I couldn't connect. You can [get an instant estimate](/book/) or call or text us at ${site.phoneDisplay}.`;
    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.filter((m) => m !== GREETING).slice(-16) }),
      });
      const data = await res.json();
      if (typeof data?.reply === "string" && data.reply) answer = data.reply;
    } catch { /* keep the fallback answer */ }
    setMsgs((m) => [...m, { role: "assistant", content: answer }]);
    setBusy(false);
  }

  if (!open) {
    return (
      <button type="button" className={ui.launcher} onClick={() => setOpen(true)} aria-label="Open chat: ask us a question">
        <ChatIcon className="h-6 w-6 md:h-5 md:w-5" /> <span className="hidden md:inline">Ask us</span>
      </button>
    );
  }
  return (
    <section className={ui.panel} role="dialog" aria-label={`Chat with ${site.shortName}`}>
      <div className={ui.header}>
        <div>
          <p className={ui.title}>Ask {site.shortName}</p>
          <p className={ui.subtitle}>Automated assistant · replies in seconds</p>
        </div>
        <button type="button" className={ui.close} onClick={() => setOpen(false)} aria-label="Close chat"><CloseIcon className="h-5 w-5" /></button>
      </div>
      <div ref={listRef} className={ui.list} aria-live="polite">
        {msgs.map((m, i) => <p key={i} className={m.role === "user" ? ui.me : ui.bot}>{m.role === "user" ? m.content : <Reply text={m.content} />}</p>)}
        {busy && <p className={ui.bot}>Typing…</p>}
      </div>
      {msgs.length === 1 && (
        <div className={ui.chips}>{STARTERS.map((s) => <button key={s} type="button" className={ui.chip} onClick={() => send(s)}>{s}</button>)}</div>
      )}
      <form className={ui.form} onSubmit={(e) => { e.preventDefault(); send(draft); }}>
        <input ref={inputRef} className={ui.input} value={draft} maxLength={MAX_CHARS} onChange={(e) => setDraft(e.target.value)} placeholder="Type your question…" aria-label="Your question" />
        <button type="submit" className={ui.send} disabled={busy || !draft.trim()}>Send</button>
      </form>
      <p className={ui.note}>AI answers can be wrong. For prices, use the instant estimate. Please don&apos;t share personal details here.</p>
    </section>
  );
}
