"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { estimate, jobMinutes, money, type CleaningTypeId, type FrequencyId } from "@/config/pricing";
import { isEmail, isPhone } from "@/lib/submit";
import { publicApi } from "@/lib/api";
import { usePublicConfig } from "@/lib/usePublicConfig";
import type { Slot } from "@/lib/data/types";
import { fmtTime, fmtDate } from "@/lib/time";
import SampleNotice from "./SampleNotice";
import Done from "./Done";
import { amountDue, dollars } from "@/lib/payments";
import SlotPicker, { type Day } from "./SlotPicker";


function Stepper({ label, value, set, min, max }: { label: string; value: number; set: (n: number) => void; min: number; max: number }) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex items-center gap-2">
        <button type="button" className="chip w-12 text-xl" onClick={() => set(Math.max(min, value - 1))} aria-label={`Fewer ${label.toLowerCase()}`}>−</button>
        <output className="w-12 text-center text-2xl font-extrabold tabular-nums" aria-live="polite">{value}</output>
        <button type="button" className="chip w-12 text-xl" onClick={() => set(Math.min(max, value + 1))} aria-label={`More ${label.toLowerCase()}`}>+</button>
      </div>
    </div>
  );
}

export default function BookingForm() {
  const { pricing, schedule, cardPayments } = usePublicConfig();
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");
  const [type, setType] = useState<CleaningTypeId>("standard");
  const [sizeBand, setSizeBand] = useState("m");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [frequency, setFrequency] = useState<FrequencyId>("biweekly");
  const [extras, setExtras] = useState<string[]>([]);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [days, setDays] = useState<Day[] | null>(null);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [slotsError, setSlotsError] = useState("");
  const [f, setF] = useState({ name: "", email: "", phone: "", street: "", city: "Phoenixville", zip: "", access: "", notes: "", whatsapp: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ reference: string; token: string; start: string; status: string } | null>(null);
  const [sendError, setSendError] = useState("");

  // Prefill from homepage quick estimator (?type=deep&beds=3&baths=2&size=m&freq=weekly)
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const t = q.get("type");
    if (t && pricing.cleaningTypes.some((c) => c.id === t)) setType(t as CleaningTypeId);
    const s = q.get("size");
    if (s && pricing.sizeBands.some((b) => b.id === s)) setSizeBand(s);
    const fr = q.get("freq");
    if (fr && pricing.frequencies.some((x) => x.id === fr)) setFrequency(fr as FrequencyId);
    const b = Number(q.get("beds"));
    if (b >= 1 && b <= 8) setBedrooms(b);
    const ba = Number(q.get("baths"));
    if (ba >= 1 && ba <= 6) setBathrooms(ba);
  }, []);

  const service = useMemo(() => ({ type, sizeBand, bedrooms, bathrooms, frequency, extras }), [type, sizeBand, bedrooms, bathrooms, frequency, extras]);
  const est = useMemo(() => estimate(service, pricing), [service, pricing]);
  const minutes = jobMinutes(service, pricing);

  // Open times depend on how long the job takes; refresh when that changes
  useEffect(() => {
    let live = true;
    setSlotsLoading(true);
    const t = setTimeout(() => {
      publicApi.availability(service).then((r) => {
        if (!live) return;
        setSlotsLoading(false);
        if (r && "days" in r) { setDays(r.days); setSlotsError(""); }
        else setSlotsError("We couldn't load open times. Please call or text us.");
      });
    }, 250);
    return () => { live = false; clearTimeout(t); };
  }, [minutes]); // eslint-disable-line react-hooks/exhaustive-deps
  const onSlot = useCallback((s: Slot | null) => setSlot(s), []);
  const toggleExtra = (id: string) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));
  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.name.trim()) er.name = "Please enter your name.";
    if (!isEmail(f.email)) er.email = "Please enter a valid email.";
    if (!isPhone(f.phone)) er.phone = "Please enter a phone number with area code.";
    if (!f.street.trim()) er.street = "Please enter the street address.";
    if (!/^\d{5}$/.test(f.zip.trim())) er.zip = "5-digit ZIP code.";
    if (!slot) er.slot = "Choose a date and start time.";
    setErrors(er);
    if (Object.keys(er).length) {
      const first = Object.keys(er)[0];
      (document.getElementById(`f-${first}`) ?? document.getElementById("slot-section"))?.focus();
      return;
    }
    setBusy(true);
    setSendError("");
    const r = await publicApi.book({
      start: slot!.start,
      service,
      customer: { name: f.name, email: f.email, phone: f.phone, street: f.street, city: f.city, zip: f.zip, whatsapp: f.whatsapp },
      access: f.access,
      notes: f.notes,
    });
    setBusy(false);
    if (r.ok) {
      setResult({ reference: r.booking.ref, token: r.booking.manageToken, start: r.booking.start, status: r.booking.status });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setSendError(r.error);
      if (r.code === "slot_taken") {
        setSlot(null);
        publicApi.availability(service).then((a) => "days" in a && setDays(a.days));
      }
    }
  }

  if (result)
    return (
      <Done title="Booking request received" reference={result.reference} manage={{ ref: result.reference, token: result.token }}>
        <p className="mt-3 text-ink">
          <strong>{pricing.cleaningTypes.find((t) => t.id === type)?.name}</strong> on <strong>{fmtDate(result.start, schedule.timezone, { weekday: "long", month: "long", day: "numeric" })}</strong> at <strong>{fmtTime(result.start, schedule.timezone)}</strong>.
        </p>
        <p className="mt-2 text-sm text-muted">
          {est.kind === "estimate" ? `Estimate ${money(est.low)}–${money(est.high)}. ` : "Price to be confirmed after review. "}This time is held for you. We'll confirm it and the final price shortly.
        </p>
        {cardPayments && est.kind === "estimate" && pricing.depositPct > 0 && (() => {
          const dep = amountDue({ status: "requested", finalPrice: null, estimate: est }, 0, pricing.depositPct);
          return dep && (
            <div className="mt-5 rounded-2xl bg-brand-light/70 p-4">
              <p className="font-semibold">Want to secure your time now?</p>
              <p className="mt-1 text-sm text-muted">Pay an optional {dollars(dep.amount)} deposit by card. It comes off your final price.</p>
              <button className="btn-brand mt-3 disabled:opacity-50" disabled={paying} onClick={async () => {
                setPaying(true); setPayError("");
                const r = await publicApi.payStart(result.reference, result.token);
                if (r.ok) { window.location.href = r.url; return; }
                setPaying(false); setPayError(r.error);
              }}>{paying ? "Opening secure payment…" : `Pay ${dollars(dep.amount)} deposit`}</button>
              {payError && <p className="mt-2 text-sm text-red-800" role="alert">{payError}</p>}
            </div>
          );
        })()}
      </Done>
    );

  const err = (k: string) => errors[k] && <p className="mt-1 text-sm font-medium text-red-700">{errors[k]}</p>;

  const EstimateCard = (
    <div className="rounded-2xl bg-brand p-6 text-white">
      <p className="font-semibold text-white/80">Your estimate</p>
      {est.kind === "estimate" ? (
        <>
          <p className="mt-1 font-display text-4xl font-extrabold tabular-nums">{money(est.low)}–{money(est.high)}</p>
          <p className="text-sm text-white/75">per visit · {pricing.frequencies.find((x) => x.id === frequency)?.label.toLowerCase()}</p>
          <ul className="mt-4 space-y-1.5 border-t border-white/20 pt-4 text-sm">
            {est.lines.map((l) => (
              <li key={l.label} className="flex justify-between gap-3"><span>{l.label}</span><span className="tabular-nums">{money(l.amount)}</span></li>
            ))}
            {est.discount > 0 && (
              <li className="flex justify-between gap-3 text-citrus"><span>Recurring discount</span><span className="tabular-nums">−{money(est.discount)}</span></li>
            )}
            <li className="flex justify-between gap-3 border-t border-white/20 pt-2 font-bold"><span>Estimated total</span><span className="tabular-nums">{money(est.total)}</span></li>
          </ul>
        </>
      ) : (
        <>
          <p className="mt-1 font-display text-3xl font-extrabold">Custom quote</p>
          <p className="mt-2 text-white/85">{est.reason} Send your request and we'll reply with a price.</p>
        </>
      )}
      <p className="mt-4 text-sm text-white/75">Preliminary estimate. We confirm the final price before your first clean.</p>
      <SampleNotice className="mt-3" sample={pricing.isSample} />
    </div>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="space-y-8">
        <fieldset className="card">
          <legend className="px-1 font-display text-xl font-extrabold">1. Type of cleaning</legend>
          <div className="mt-2 grid gap-3 sm:grid-cols-2">
            {pricing.cleaningTypes.map((t) => (
              <label key={t.id} className={`chip flex-col items-start justify-start gap-1 p-4 text-left ${type === t.id ? "chip-on" : ""}`}>
                <input type="radio" name="type" value={t.id} checked={type === t.id} onChange={() => setType(t.id)} className="sr-only" />
                <span className="text-base font-bold">{t.name}</span>
                <span className="text-sm font-normal text-muted">{t.desc}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend className="px-1 font-display text-xl font-extrabold">2. Your home</legend>
          <label className="label mt-2" htmlFor="f-size">Home size</label>
          <select id="f-size" className="input" value={sizeBand} onChange={(e) => setSizeBand(e.target.value)}>
            {pricing.sizeBands.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
          </select>
          <div className="mt-5 flex flex-wrap gap-8">
            <Stepper label="Bedrooms" value={bedrooms} set={setBedrooms} min={1} max={8} />
            <Stepper label="Bathrooms" value={bathrooms} set={setBathrooms} min={1} max={6} />
          </div>
          <span className="label mt-6">How often?</span>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {pricing.frequencies.map((x) => (
              <label key={x.id} className={`chip flex-col py-2 ${frequency === x.id ? "chip-on" : ""}`}>
                <input type="radio" name="freq" className="sr-only" checked={frequency === x.id} onChange={() => setFrequency(x.id)} />
                {x.label}
                {x.discountPct > 0 && <span className="text-xs font-medium text-brand-mid">save {x.discountPct}%</span>}
              </label>
            ))}
          </div>
          {type === "move" && frequency !== "once" && <p className="mt-2 text-sm text-muted">Move-in / move-out cleans are one-time, so no recurring discount applies.</p>}
          <span className="label mt-6">Extras</span>
          <div className="grid gap-2 sm:grid-cols-2">
            {pricing.extras.map((x) => (
              <label key={x.id} className={`chip justify-between gap-3 ${extras.includes(x.id) ? "chip-on" : ""}`}>
                <span className="flex items-center gap-2">
                  <input type="checkbox" checked={extras.includes(x.id)} onChange={() => toggleExtra(x.id)} className="h-4 w-4 accent-brand" />
                  {x.label}
                </span>
                <span className="tabular-nums text-muted">+{money(x.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="lg:hidden">{EstimateCard}</div>

        <fieldset className="card" id="slot-section" tabIndex={-1}>
          <legend className="px-1 font-display text-xl font-extrabold">3. Choose a time</legend>
          <div>
            <p className="mb-3 text-sm text-muted">Showing real open times for a job of about {Math.floor(minutes / 60)}h{minutes % 60 ? ` ${minutes % 60}m` : ""}. Times are Eastern.</p>
            <SlotPicker days={days} timezone={schedule.timezone} value={slot} onChange={onSlot} loading={slotsLoading} error={slotsError} />
            {err("slot")}
          </div>
        </fieldset>

        <fieldset className="card">
          <legend className="px-1 font-display text-xl font-extrabold">4. Your details</legend>
          <div className="mt-2 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><label className="label" htmlFor="f-name">Full name</label><input id="f-name" className="input" autoComplete="name" value={f.name} onChange={upd("name")} />{err("name")}</div>
            <div><label className="label" htmlFor="f-email">Email</label><input id="f-email" type="email" className="input" autoComplete="email" value={f.email} onChange={upd("email")} />{err("email")}</div>
            <div><label className="label" htmlFor="f-phone">Mobile phone</label><input id="f-phone" type="tel" className="input" autoComplete="tel" value={f.phone} onChange={upd("phone")} />{err("phone")}</div>
            <div className="sm:col-span-2"><label className="label" htmlFor="f-street">Street address</label><input id="f-street" className="input" autoComplete="street-address" value={f.street} onChange={upd("street")} />{err("street")}</div>
            <div><label className="label" htmlFor="f-city">Town</label><input id="f-city" className="input" autoComplete="address-level2" value={f.city} onChange={upd("city")} /></div>
            <div><label className="label" htmlFor="f-zip">ZIP code</label><input id="f-zip" inputMode="numeric" className="input" autoComplete="postal-code" value={f.zip} onChange={upd("zip")} />{err("zip")}</div>
            <div className="sm:col-span-2"><label className="label" htmlFor="f-access">How will we get in? (optional)</label><input id="f-access" className="input" placeholder="I'll be home, lockbox, door code…" value={f.access} onChange={upd("access")} /></div>
            <div className="sm:col-span-2"><label className="label" htmlFor="f-notes">Special instructions (optional)</label><textarea id="f-notes" rows={3} className="input" placeholder="Pets, allergies, areas to focus on…" value={f.notes} onChange={upd("notes")} /></div>
          </div>
        </fieldset>

        {sendError && <p className="rounded-lg bg-red-50 px-4 py-3 font-medium text-red-800">{sendError}</p>}
        <div className="flex flex-wrap items-center gap-4">
          <button type="submit" disabled={busy} className="btn-brand min-w-[220px] text-lg disabled:opacity-60">{busy ? "Sending…" : "Request booking"}</button>
          <p className="text-sm text-muted">No payment needed now. You can reschedule or cancel free up to {schedule.cancelHours} hours before.</p>
        </div>
      </div>
      <aside className="hidden lg:block"><div className="sticky top-32">{EstimateCard}</div></aside>
    </form>
  );
}
