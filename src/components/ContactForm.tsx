"use client";
import { useState } from "react";
import { submitRequest, isEmail } from "@/lib/submit";
import Done from "./Done";
export default function ContactForm() {
  const [f, setF] = useState({ name: "", email: "", phone: "", message: "", callback: false });
  const [err, setErr] = useState("");
  const [result, setResult] = useState<{ reference: string; mode: "preview" | "live" } | null>(null);
  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!f.name.trim() || !isEmail(f.email) || !f.message.trim()) return setErr("Please add your name, a valid email and a message.");
    setErr("");
    const r = await submitRequest("contact", f);
    if (r.ok) setResult({ reference: r.reference, mode: r.mode });
    else setErr(r.error);
  }
  if (result) return <Done title="Message received" reference={result.reference} mode={result.mode} />;
  return (
    <form onSubmit={onSubmit} noValidate className="card grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2"><label className="label" htmlFor="c-name">Name</label><input id="c-name" className="input" autoComplete="name" value={f.name} onChange={upd("name")} /></div>
      <div><label className="label" htmlFor="c-email">Email</label><input id="c-email" type="email" className="input" autoComplete="email" value={f.email} onChange={upd("email")} /></div>
      <div><label className="label" htmlFor="c-phone">Phone (optional)</label><input id="c-phone" type="tel" className="input" autoComplete="tel" value={f.phone} onChange={upd("phone")} /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="c-message">Message</label><textarea id="c-message" rows={5} className="input" value={f.message} onChange={upd("message")} /></div>
      <label className="flex items-center gap-3 text-[15px] sm:col-span-2"><input type="checkbox" checked={f.callback} onChange={upd("callback")} className="h-5 w-5 accent-brand" />Please call me back</label>
      {err && <p className="rounded-lg bg-red-50 px-4 py-3 font-medium text-red-800 sm:col-span-2">{err}</p>}
      <div className="sm:col-span-2"><button className="btn-brand" type="submit">Send message</button></div>
    </form>
  );
}
