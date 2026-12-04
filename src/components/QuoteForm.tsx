"use client";
import { useState } from "react";
import { submitRequest, isEmail, isPhone } from "@/lib/submit";
import Done from "./Done";

const facilityTypes = ["Office", "Retail store", "Medical / dental office", "Gym / fitness studio", "Restaurant / café", "School / daycare", "Church / place of worship", "Apartment common areas / HOA", "Warehouse / light industrial", "Other"];
const frequencies = ["One-time", "Daily (5+ days a week)", "2–3 times a week", "Weekly", "Every 2 weeks", "Monthly", "Not sure yet"];

export default function QuoteForm() {
  const [f, setF] = useState({
    business: "", facilityType: "Office", street: "", city: "Phoenixville", zip: "", sqft: "", restrooms: "1", frequency: "Weekly",
    timing: "After hours", requirements: "", contactName: "", email: "", phone: "", inspectionDate: "", whatsapp: false,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ reference: string; mode: "preview" | "live" } | null>(null);
  const [sendError, setSendError] = useState("");
  const upd = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value });

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!f.business.trim()) er.business = "Please enter the business or facility name.";
    if (!f.street.trim()) er.street = "Please enter the property address.";
    if (!/^\d{5}$/.test(f.zip.trim())) er.zip = "5-digit ZIP code.";
    if (!f.contactName.trim()) er.contactName = "Please enter a contact name.";
    if (!isEmail(f.email)) er.email = "Please enter a valid email.";
    if (!isPhone(f.phone)) er.phone = "Please enter a phone number with area code.";
    setErrors(er);
    if (Object.keys(er).length) return document.getElementById(`q-${Object.keys(er)[0]}`)?.focus();
    setBusy(true);
    setSendError("");
    const r = await submitRequest("commercial-quote", f);
    setBusy(false);
    if (r.ok) {
      setResult({ reference: r.reference, mode: r.mode });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else setSendError(r.error);
  }

  if (result)
    return (
      <Done title="Quote request received" reference={result.reference} mode={result.mode}>
        <p className="mt-3 text-sm text-muted">We review every commercial request personally. You'll get a written quote, or a call to arrange a walkthrough, within one to two business days. Nothing is booked or charged until you accept.</p>
      </Done>
    );

  const err = (k: string) => errors[k] && <p className="mt-1 text-sm font-medium text-red-700">{errors[k]}</p>;
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate() + 0).padStart(2, "0")}`;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      <fieldset className="card">
        <legend className="px-1 font-display text-xl font-extrabold">1. Your facility</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="q-business">Business or facility name</label><input id="q-business" className="input" autoComplete="organization" value={f.business} onChange={upd("business")} />{err("business")}</div>
          <div><label className="label" htmlFor="q-facilityType">Facility type</label><select id="q-facilityType" className="input" value={f.facilityType} onChange={upd("facilityType")}>{facilityTypes.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="label" htmlFor="q-sqft">Approximate square footage</label><input id="q-sqft" inputMode="numeric" className="input" placeholder="e.g. 3,500" value={f.sqft} onChange={upd("sqft")} /></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="q-street">Property address</label><input id="q-street" className="input" autoComplete="street-address" value={f.street} onChange={upd("street")} />{err("street")}</div>
          <div><label className="label" htmlFor="q-city">Town</label><input id="q-city" className="input" value={f.city} onChange={upd("city")} /></div>
          <div><label className="label" htmlFor="q-zip">ZIP code</label><input id="q-zip" inputMode="numeric" className="input" value={f.zip} onChange={upd("zip")} />{err("zip")}</div>
          <div><label className="label" htmlFor="q-restrooms">Number of restrooms</label><select id="q-restrooms" className="input" value={f.restrooms} onChange={upd("restrooms")}>{["0", "1", "2", "3", "4", "5", "6–10", "More than 10"].map((n) => <option key={n}>{n}</option>)}</select></div>
        </div>
      </fieldset>

      <fieldset className="card">
        <legend className="px-1 font-display text-xl font-extrabold">2. What you need</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <div><label className="label" htmlFor="q-frequency">Cleaning frequency</label><select id="q-frequency" className="input" value={f.frequency} onChange={upd("frequency")}>{frequencies.map((t) => <option key={t}>{t}</option>)}</select></div>
          <div><label className="label" htmlFor="q-timing">Preferred cleaning time</label><select id="q-timing" className="input" value={f.timing} onChange={upd("timing")}>{["After hours", "Early morning", "During business hours", "Weekends", "Flexible"].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="sm:col-span-2"><label className="label" htmlFor="q-requirements">Special requirements (optional)</label><textarea id="q-requirements" rows={4} className="input" placeholder="Floor types, high-touch areas, supplies you'd like us to restock, security or key-card access…" value={f.requirements} onChange={upd("requirements")} /></div>
          <div><label className="label" htmlFor="q-inspectionDate">Preferred walkthrough date (optional)</label><input id="q-inspectionDate" type="date" min={minDate} className="input" value={f.inspectionDate} onChange={upd("inspectionDate")} /></div>
        </div>
      </fieldset>

      <fieldset className="card">
        <legend className="px-1 font-display text-xl font-extrabold">3. Contact details</legend>
        <div className="mt-2 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="q-contactName">Contact name</label><input id="q-contactName" className="input" autoComplete="name" value={f.contactName} onChange={upd("contactName")} />{err("contactName")}</div>
          <div><label className="label" htmlFor="q-email">Email</label><input id="q-email" type="email" className="input" autoComplete="email" value={f.email} onChange={upd("email")} />{err("email")}</div>
          <div><label className="label" htmlFor="q-phone">Phone</label><input id="q-phone" type="tel" className="input" autoComplete="tel" value={f.phone} onChange={upd("phone")} />{err("phone")}</div>
        </div>
        <label className="mt-4 flex items-center gap-3 text-[15px]"><input type="checkbox" checked={f.whatsapp} onChange={upd("whatsapp")} className="h-5 w-5 accent-brand" />Send quote updates by WhatsApp too</label>
      </fieldset>

      {sendError && <p className="rounded-lg bg-red-50 px-4 py-3 font-medium text-red-800">{sendError}</p>}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={busy} className="btn-brand min-w-[220px] text-lg disabled:opacity-60">{busy ? "Sending…" : "Request my free quote"}</button>
        <p className="text-sm text-muted">Free, no obligation. We review every request before quoting.</p>
      </div>
    </form>
  );
}
