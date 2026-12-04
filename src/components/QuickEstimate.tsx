"use client";
import { useState } from "react";
import { estimate, money, type CleaningTypeId, type FrequencyId } from "@/config/pricing";
import { usePublicConfig } from "@/lib/usePublicConfig";
import SampleNotice from "./SampleNotice";

export default function QuickEstimate() {
  const { pricing } = usePublicConfig();
  const [type, setType] = useState<CleaningTypeId>("standard");
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [size, setSize] = useState("m");
  const [freq, setFreq] = useState<FrequencyId>("biweekly");
  const est = estimate({ type, sizeBand: size, bedrooms: beds, bathrooms: baths, frequency: freq, extras: [] }, pricing);
  const href = `/book/?type=${type}&beds=${beds}&baths=${baths}&size=${size}&freq=${freq}`;
  const sel = "input py-2.5";
  return (
    <div className="rounded-[1.75rem] bg-white p-5 shadow-[0_30px_70px_-25px_rgba(20,41,31,0.45)] ring-1 ring-brand/5 sm:p-7">
      <p className="eyebrow">Instant estimate</p><p className="mt-1 font-display text-2xl font-semibold text-brand">Your home, priced in seconds</p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label" htmlFor="qe-type">Cleaning type</label>
          <select id="qe-type" className={sel} value={type} onChange={(e) => setType(e.target.value as CleaningTypeId)}>
            {pricing.cleaningTypes.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="qe-beds">Bedrooms</label>
          <select id="qe-beds" className={sel} value={beds} onChange={(e) => setBeds(+e.target.value)}>{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select>
        </div>
        <div>
          <label className="label" htmlFor="qe-baths">Bathrooms</label>
          <select id="qe-baths" className={sel} value={baths} onChange={(e) => setBaths(+e.target.value)}>{[1, 2, 3, 4, 5].map((n) => <option key={n}>{n}</option>)}</select>
        </div>
        <div>
          <label className="label" htmlFor="qe-size">Size</label>
          <select id="qe-size" className={sel} value={size} onChange={(e) => setSize(e.target.value)}>{pricing.sizeBands.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}</select>
        </div>
        <div>
          <label className="label" htmlFor="qe-freq">How often</label>
          <select id="qe-freq" className={sel} value={freq} onChange={(e) => setFreq(e.target.value as FrequencyId)}>{pricing.frequencies.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}</select>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-3 rounded-2xl bg-ivory p-4 ring-1 ring-brand/10">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-muted">Estimated per visit</p>
          <p className="font-display text-4xl font-semibold tabular-nums text-brand" aria-live="polite">
            {est.kind === "estimate" ? `${money(est.low)}–${money(est.high)}` : "Custom quote"}
          </p>
        </div>
        <a href={href} className="btn-brand">Continue booking</a>
      </div>
      <SampleNotice className="mt-3" sample={pricing.isSample} />
    </div>
  );
}
