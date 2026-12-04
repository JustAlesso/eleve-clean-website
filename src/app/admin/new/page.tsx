"use client";
// Add a booking for a customer who called, messaged on WhatsApp or asked in person.
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminShell from "@/components/admin/AdminShell";
import { Card, useLoad } from "@/components/admin/ui";
import SlotPicker, { type Day } from "@/components/SlotPicker";
import { adminNotify, adminRepo } from "@/lib/api";
import * as core from "@/lib/data/core";
import { summarize } from "@/lib/customers";
import { estimate, jobMinutes, money, type CleaningTypeId, type FrequencyId } from "@/config/pricing";
import type { Slot } from "@/lib/data/types";
import { fmtTime, fmtDay, dateKey } from "@/lib/time";
import { go } from "@/lib/nav";

const channels = ["phone", "WhatsApp", "text message", "email", "in person"];
const blank = { name: "", phone: "", email: "", street: "", city: "Phoenixville", zip: "", whatsapp: false, access: "", notes: "" };

export default function NewBooking() {
  const { data } = useLoad(async () => {
    const r = adminRepo();
    const [cfg, b, q] = await Promise.all([r.getConfig(), r.listBookings(), r.listQuotes()]);
    return { ...cfg, customers: summarize(b, q).filter((c) => !c.commercial) };
  });
  return <AdminShell title="New booking" back="/admin/bookings/">{!data ? <p className="text-muted">Loading…</p> : <Form {...data} />}</AdminShell>;
}

function Form({ pricing, schedule, customers }: { pricing: import("@/config/pricing").Pricing; schedule: import("@/lib/data/types").Schedule; customers: ReturnType<typeof summarize> }) {
  const repo = adminRepo();
  const [f, setF] = useState(blank);
  const [find, setFind] = useState("");
  const [type, setType] = useState<CleaningTypeId>("standard");
  const [sizeBand, setSizeBand] = useState("m");
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [frequency, setFrequency] = useState<FrequencyId>("once");
  const [extras, setExtras] = useState<string[]>([]);
  const [length, setLength] = useState(""); // minutes, blank = automatic
  const [price, setPrice] = useState("");
  const [channel, setChannel] = useState("phone");
  const [days, setDays] = useState<Day[] | null>(null);
  const [slot, setSlot] = useState<Slot | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sendEmail, setSendEmail] = useState(true);

  const service = useMemo(() => ({ type, sizeBand, bedrooms, bathrooms, frequency, extras }), [type, sizeBand, bedrooms, bathrooms, frequency, extras]);
  const est = estimate(service, pricing);
  const auto = jobMinutes(service, pricing);
  const minutes = Number(length) >= 30 ? Math.round(Number(length) / 15) * 15 : auto;
  const tz = schedule.timezone;

  useEffect(() => {
    let live = true;
    setDays(null);
    core.adminAvailability(repo, minutes).then((d) => live && setDays(d));
    return () => { live = false; };
  }, [minutes]); // eslint-disable-line react-hooks/exhaustive-deps
  const onSlot = useCallback((s: Slot | null) => setSlot(s), []);

  const matches = find.trim().length >= 2
    ? customers.filter((c) => `${c.name} ${c.phone} ${c.email}`.toLowerCase().includes(find.toLowerCase()) || (find.replace(/\D/g, "").length >= 3 && c.phone.replace(/\D/g, "").includes(find.replace(/\D/g, "")))).slice(0, 5)
    : [];
  const useCustomer = (c: (typeof customers)[number]) => {
    const last = [...c.bookings].sort((a, b) => b.start.localeCompare(a.start))[0];
    if (last) {
      setF({ ...blank, ...last.customer, access: last.access, notes: "" });
      setType(last.service.type); setSizeBand(last.service.sizeBand); setBedrooms(last.service.bedrooms); setBathrooms(last.service.bathrooms); setFrequency(last.service.frequency); setExtras(last.service.extras);
    }
    setFind("");
  };
  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });
  const toggleExtra = (id: string) => setExtras((xs) => (xs.includes(id) ? xs.filter((x) => x !== id) : [...xs, id]));

  async function save() {
    setError("");
    if (!slot) return setError("Choose a date and start time.");
    setBusy(true);
    const r = await core.createAdminBooking(repo, {
      start: slot.start, service, access: f.access, notes: f.notes, channel,
      customer: { name: f.name, email: f.email, phone: f.phone, street: f.street, city: f.city, zip: f.zip, whatsapp: f.whatsapp },
      minutes: length ? minutes : undefined,
      finalPrice: price ? Number(price) : null,
    });
    setBusy(false);
    if (r.ok) {
      if (sendEmail && f.email.trim()) await adminNotify(r.booking.id, "confirmed");
      return go(`/admin/booking/?id=${r.booking.id}`);
    }
    setError(r.error);
    if (r.code === "slot_taken") { setSlot(null); setDays(await core.adminAvailability(repo, minutes)); }
  }

  return (
    <div className="space-y-4">
      <Card title="Customer">
        {customers.length > 0 && (
          <div className="mb-4">
            <label className="label" htmlFor="n-find">Returning customer? Search by name or phone</label>
            <input id="n-find" className="input" value={find} onChange={(e) => setFind(e.target.value)} placeholder="e.g. Smith or 610" autoComplete="off" />
            {matches.length > 0 && (
              <div className="mt-2 space-y-1">
                {matches.map((c) => (
                  <button key={c.key} type="button" onClick={() => useCustomer(c)} className="block w-full rounded-xl border border-ink/10 bg-white p-3 text-left hover:border-brand">
                    <span className="font-semibold">{c.name}</span> <span className="text-sm text-muted">{[c.phone, c.town].filter(Boolean).join(" · ")}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="name" label="Name" value={f.name} onChange={upd("name")} autoComplete="off" />
          <Field id="phone" label="Phone" value={f.phone} onChange={upd("phone")} type="tel" inputMode="tel" />
          <Field id="email" label="Email (optional)" value={f.email} onChange={upd("email")} type="email" />
          <Field id="street" label="Street address" value={f.street} onChange={upd("street")} />
          <Field id="city" label="Town" value={f.city} onChange={upd("city")} />
          <Field id="zip" label="ZIP" value={f.zip} onChange={upd("zip")} inputMode="numeric" maxLength={5} />
        </div>
        <label className="mt-3 flex items-center gap-2"><input type="checkbox" checked={f.whatsapp} onChange={upd("whatsapp")} className="h-5 w-5" /> Prefers WhatsApp</label>
        <div className="mt-3">
          <label className="label" htmlFor="n-channel">How did they book?</label>
          <select id="n-channel" className="input" value={channel} onChange={(e) => setChannel(e.target.value)}>{channels.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select>
        </div>
      </Card>

      <Card title="The job">
        <div className="grid gap-3 sm:grid-cols-2">
          <Select id="type" label="Cleaning type" value={type} onChange={(v) => setType(v as CleaningTypeId)} options={pricing.cleaningTypes.map((c) => [c.id, c.name])} />
          <Select id="size" label="Home size" value={sizeBand} onChange={setSizeBand} options={pricing.sizeBands.map((b) => [b.id, b.label])} />
          <Select id="beds" label="Bedrooms" value={String(bedrooms)} onChange={(v) => setBedrooms(Number(v))} options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), String(n)])} />
          <Select id="baths" label="Bathrooms" value={String(bathrooms)} onChange={(v) => setBathrooms(Number(v))} options={[1, 2, 3, 4, 5, 6].map((n) => [String(n), String(n)])} />
          <Select id="freq" label="How often" value={frequency} onChange={(v) => setFrequency(v as FrequencyId)} options={pricing.frequencies.map((x) => [x.id, x.label])} />
        </div>
        <fieldset className="mt-3">
          <legend className="label">Extras</legend>
          <div className="flex flex-wrap gap-2">{pricing.extras.map((x) => <button type="button" key={x.id} onClick={() => toggleExtra(x.id)} className={`chip ${extras.includes(x.id) ? "chip-on" : ""}`} aria-pressed={extras.includes(x.id)}>{x.label}</button>)}</div>
        </fieldset>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="n-length">Job length (minutes)</label>
            <input id="n-length" className="input" inputMode="numeric" value={length} onChange={(e) => setLength(e.target.value.replace(/\D/g, ""))} placeholder={`Automatic: ${auto}`} />
            <p className="mt-1 text-sm text-muted">Leave blank to use the usual time for this job.</p>
          </div>
          <div>
            <label className="label" htmlFor="n-price">Agreed price ($, optional)</label>
            <input id="n-price" className="input" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))} />
            <p className="mt-1 text-sm text-muted">{est.kind === "estimate" ? `Online estimate: ${money(est.low)}–${money(est.high)}` : "No online price for this job: agree one with the customer."}</p>
          </div>
          <Field id="access" label="Access (key, code, pets)" value={f.access} onChange={upd("access")} />
          <Field id="notes" label="Customer's requests" value={f.notes} onChange={upd("notes")} />
        </div>
      </Card>

      <Card title="Date and time">
        <p className="mb-3 text-sm text-muted">Only times that fit your hours, buffers and other jobs are shown. As the owner you can book today or tomorrow too.</p>
        <SlotPicker days={days} timezone={tz} value={slot} onChange={onSlot} loading={!days} />
      </Card>

      {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-red-800" role="alert">{error}</p>}
      <div className="sticky bottom-20 z-20 rounded-2xl border border-ink/10 bg-white p-3 shadow-lg lg:bottom-4">
        <p className="mb-2 text-sm">{slot ? <>Booking <strong>{fmtDay(dateKey(new Date(slot.start), tz))}, {fmtTime(slot.start, tz)}</strong> · {minutes} min · confirmed straight away</> : "Choose a time above."}</p>
        {f.email.trim() && <label className="mb-2 flex items-center gap-2 text-sm"><input type="checkbox" className="h-5 w-5" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} /> Email the customer a confirmation</label>}
        <button className="btn-brand w-full disabled:opacity-50" disabled={busy || !slot} onClick={save}>{busy ? "Saving…" : "Save booking"}</button>
      </div>
    </div>
  );
}

function Field({ id, label, ...p }: { id: string; label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <div><label className="label" htmlFor={`n-${id}`}>{label}</label><input id={`n-${id}`} className="input" {...p} /></div>;
}
function Select({ id, label, value, onChange, options }: { id: string; label: string; value: string; onChange: (v: string) => void; options: string[][] }) {
  return <div><label className="label" htmlFor={`n-${id}`}>{label}</label><select id={`n-${id}`} className="input" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>;
}
