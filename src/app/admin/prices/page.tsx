"use client";
import { useEffect, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Card, useLoad } from "@/components/admin/ui";
import { adminRepo } from "@/lib/api";
import { estimate, money, type Pricing } from "@/config/pricing";

const n = (v: string) => Math.max(0, Number(v.replace(/[^\d.]/g, "")) || 0);

export default function PricesPage() {
  const { data } = useLoad(() => adminRepo().getConfig());
  const [p, setP] = useState<Pricing | null>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => { if (data) setP(data.pricing); }, [data]);
  if (!p) return <AdminShell title="Prices" back="/admin/more/"><p className="text-muted">Loading…</p></AdminShell>;
  const set = (patch: Partial<Pricing>) => setP({ ...p, ...patch });
  const ex = estimate({ type: "standard", sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "biweekly", extras: [] }, p);
  const money$ = (label: string, value: number, onChange: (v: number) => void, id: string) => (
    <div className="flex items-center justify-between gap-3 py-2">
      <label htmlFor={id} className="min-w-0">{label}</label>
      <div className="flex items-center gap-1"><span className="text-muted">$</span><input id={id} inputMode="decimal" className="input w-24 py-2 text-right" value={value} onChange={(e) => onChange(n(e.target.value))} /></div>
    </div>
  );
  return (
    <AdminShell title="Prices" back="/admin/more/">
      <div className="space-y-4">
        {msg && <p className="rounded-xl bg-citrus/60 px-4 py-3 font-medium" role="status">{msg}</p>}
        <Card>
          <label className="flex items-start gap-3"><input type="checkbox" className="mt-1 h-5 w-5 accent-brand" checked={!p.isSample} onChange={(e) => set({ isSample: !e.target.checked })} /><span><strong>These are my real prices.</strong><br /><span className="text-sm text-muted">While unticked, the website says prices are samples.</span></span></label>
          <p className="mt-3 rounded-lg bg-brand-light px-3 py-2 text-sm">Example: 3 bed, 2 bath, 1,000–2,000 sq ft, every 2 weeks → <strong>{ex.kind === "estimate" ? `${money(ex.low)}–${money(ex.high)}` : "quote"}</strong></p>
        </Card>
        <Card title="Starting prices">
          <div className="divide-y divide-ink/10">
            {p.cleaningTypes.map((t, i) => t.quoteOnly ? <p key={t.id} className="py-2 text-muted">{t.name}: always quoted after review</p> : money$(t.name, t.base, (v) => set({ cleaningTypes: p.cleaningTypes.map((x, j) => (j === i ? { ...x, base: v } : x)) }), `p-type-${t.id}`))}
            {money$("Each extra bedroom (after the 1st)", p.perBedroom, (v) => set({ perBedroom: v }), "p-bed")}
            {money$("Each extra bathroom (after the 1st)", p.perBathroom, (v) => set({ perBathroom: v }), "p-bath")}
          </div>
        </Card>
        <Card title="Home size add-ons">
          <div className="divide-y divide-ink/10">{p.sizeBands.map((b, i) => b.quoteOnly ? <p key={b.id} className="py-2 text-muted">{b.label}: quoted after review</p> : money$(b.label, b.add, (v) => set({ sizeBands: p.sizeBands.map((x, j) => (j === i ? { ...x, add: v } : x)) }), `p-size-${b.id}`))}</div>
        </Card>
        <Card title="Extras">
          <div className="divide-y divide-ink/10">{p.extras.map((x, i) => money$(x.label, x.price, (v) => set({ extras: p.extras.map((y, j) => (j === i ? { ...y, price: v } : y)) }), `p-ex-${x.id}`))}</div>
        </Card>
        <Card title="Recurring discounts">
          <div className="divide-y divide-ink/10">{p.frequencies.filter((f) => f.id !== "once").map((f) => (
            <div key={f.id} className="flex items-center justify-between gap-3 py-2"><label htmlFor={`p-f-${f.id}`}>{f.label}</label><div className="flex items-center gap-1"><input id={`p-f-${f.id}`} inputMode="numeric" className="input w-20 py-2 text-right" value={f.discountPct} onChange={(e) => set({ frequencies: p.frequencies.map((x) => (x.id === f.id ? { ...x, discountPct: Math.min(90, n(e.target.value)) } : x)) })} /><span className="text-muted">%</span></div></div>
          ))}</div>
        </Card>
        <Card title="Estimate range and deposit">
          <div className="flex items-center justify-between gap-3 py-2"><label htmlFor="p-spread">Show estimates as ± this %</label><input id="p-spread" inputMode="numeric" className="input w-20 py-2 text-right" value={Math.round(p.rangeSpread * 100)} onChange={(e) => set({ rangeSpread: Math.min(50, n(e.target.value)) / 100 })} /></div>
          <div className="flex items-center justify-between gap-3 py-2"><label htmlFor="p-dep">Optional online deposit (% of the low estimate, 0 = none)</label><input id="p-dep" inputMode="numeric" className="input w-20 py-2 text-right" value={p.depositPct} onChange={(e) => set({ depositPct: Math.min(100, n(e.target.value)) })} /></div>
        </Card>
        <div className="sticky bottom-20 lg:bottom-4"><button className="btn-brand w-full shadow-lg" onClick={async () => { await adminRepo().saveConfig("pricing", p); setMsg("Prices saved. The website estimates now use them."); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Save prices</button></div>
      </div>
    </AdminShell>
  );
}
