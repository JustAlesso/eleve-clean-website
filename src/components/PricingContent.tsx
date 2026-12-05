"use client";
import { money, estimate } from "@/config/pricing";
import { usePublicConfig } from "@/lib/usePublicConfig";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import SampleNotice from "@/components/SampleNotice";

export default function PricingContent() {
  const { pricing } = usePublicConfig();
  const example = (type: "standard" | "deep" | "move") => estimate({ type, sizeBand: "m", bedrooms: 3, bathrooms: 2, frequency: "once", extras: [] }, pricing);
  return (
    <>
      <PageHero title="Pricing and packages" intro="Simple starting prices for homes. Commercial and complex jobs are quoted after review.">
        <SampleNotice className="inline-block" sample={pricing.isSample} />
      </PageHero>
      <section className="wrap py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {pricing.cleaningTypes.filter((t) => !t.quoteOnly).map((t, i) => {
            const ex = example(t.id as "standard" | "deep" | "move");
            return (
              <article key={t.id} className={`flex flex-col rounded-3xl p-7 ${i === 1 ? "bg-brand text-white" : "border border-gold/40 bg-gradient-to-b from-gold-soft to-white"}`}>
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
      <section className="bg-champagne">
        <div className="wrap grid items-center gap-6 py-14 md:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h2 className="font-display text-2xl font-extrabold">Your exact price in about a minute</h2>
            <p className="mt-2 max-w-2xl text-muted">Your price depends on your home's size, bedrooms and bathrooms, how often you'd like us to come (recurring cleans cost less), and any extras such as inside the oven or fridge. Choose these when you get your estimate and the total updates as you go.</p>
          </div>
          <a href="/book/" className="btn-brand">Get my estimate</a>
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
