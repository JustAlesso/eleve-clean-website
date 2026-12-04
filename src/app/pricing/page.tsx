import type { Metadata } from "next";
import { pricing, money, estimate } from "@/config/pricing";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import SampleNotice from "@/components/SampleNotice";

export const metadata: Metadata = { title: "Pricing & Packages", description: "House cleaning prices and packages in Phoenixville, PA. Instant estimates for homes, free quotes for businesses." };

export default function Pricing() {
  const example = (type: "standard" | "deep" | "move") => estimate({ type, sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "once", extras: [] });
  return (
    <>
      <PageHero title="Pricing and packages" intro="Simple starting prices for homes, with discounts for recurring cleans. Commercial and complex jobs are quoted after review.">
        <SampleNotice className="inline-block" />
      </PageHero>
      <section className="wrap py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {pricing.cleaningTypes.filter((t) => !t.quoteOnly).map((t, i) => {
            const ex = example(t.id as "standard" | "deep" | "move");
            return (
              <article key={t.id} className={`flex flex-col rounded-3xl p-7 ${i === 1 ? "bg-brand text-white" : "border border-brand/15 bg-white"}`}>
                <h2 className="font-display text-2xl font-extrabold">{t.name}</h2>
                <p className={`mt-1 ${i === 1 ? "text-white/80" : "text-muted"}`}>{t.desc}</p>
                <p className="mt-6 text-sm font-semibold">From</p>
                <p className="font-display text-5xl font-black tabular-nums">{money(t.base)}</p>
                <p className={`mt-2 text-sm ${i === 1 ? "text-white/80" : "text-muted"}`}>
                  Typical 3-bed, 2-bath home (1,000–2,000 sq ft): {ex.kind === "estimate" ? `${money(ex.low)}–${money(ex.high)}` : "quote"}
                </p>
                <a href={`/book/?type=${t.id}`} className={`mt-auto pt-6`}><span className={i === 1 ? "btn-primary w-full" : "btn-brand w-full"}>Get my estimate</span></a>
              </article>
            );
          })}
        </div>
      </section>
      <section className="bg-brand-light">
        <div className="wrap grid gap-10 py-16 lg:grid-cols-3">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Recurring discounts</h2>
            <ul className="mt-4 divide-y divide-brand/15">
              {pricing.frequencies.map((f) => <li key={f.id} className="flex justify-between py-3"><span>{f.label}</span><span className="font-bold">{f.discountPct ? `${f.discountPct}% off` : "Standard rate"}</span></li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold">Home size and rooms</h2>
            <ul className="mt-4 divide-y divide-brand/15">
              <li className="flex justify-between py-3"><span>Each extra bedroom</span><span className="font-bold tabular-nums">+{money(pricing.perBedroom)}</span></li>
              <li className="flex justify-between py-3"><span>Each extra bathroom</span><span className="font-bold tabular-nums">+{money(pricing.perBathroom)}</span></li>
              {pricing.sizeBands.map((b) => <li key={b.id} className="flex justify-between gap-3 py-3"><span>{b.label}</span><span className="whitespace-nowrap font-bold tabular-nums">{b.quoteOnly ? "Quote" : b.add ? `+${money(b.add)}` : "Included"}</span></li>)}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-2xl font-extrabold">Extras</h2>
            <ul className="mt-4 divide-y divide-brand/15">
              {pricing.extras.map((x) => <li key={x.id} className="flex justify-between gap-3 py-3"><span>{x.label}</span><span className="font-bold tabular-nums">+{money(x.price)}</span></li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="wrap py-16">
        <div className="card grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Commercial, post-construction and large homes</h2>
            <p className="mt-2 text-muted">These jobs vary too much for a fair instant price. Send us the details and we'll review them and reply with a written quote.</p>
          </div>
          <a href="/quote/" className="btn-brand">Request a quote</a>
        </div>
        <p className="mt-6 text-sm text-muted">Online estimates are preliminary. The final price is confirmed with you before your first clean. A deposit of {pricing.depositPct}% may be requested to secure first-time bookings.</p>
      </section>
      <CtaBand />
    </>
  );
}
