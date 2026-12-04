import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { areas, areaBySlug, others } from "@/config/areas";
import { residentialServices, commercialServices, faqs } from "@/config/content";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { CheckIcon } from "@/components/Icons";

export const dynamicParams = false;
export function generateStaticParams() {
  return areas.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const a = areaBySlug((await params).slug);
  if (!a) return {};
  return {
    title: `House & Office Cleaning in ${a.name}, PA`,
    description: `Home and commercial cleaning in ${a.name}, PA${a.zips.length ? ` (${a.zips.join(", ")})` : ""}. Instant online estimates for homes, free quotes for businesses, and easy online booking from ${site.name}.`,
    alternates: { canonical: `/areas/${a.slug}/` },
  };
}

const steps = [
  ["Get your price", "Answer a few questions about your home and see an estimate straight away."],
  ["Pick a time", "Choose a date and start time that suits you. Only real open times are shown."],
  ["We clean", "We confirm the details with you, arrive on time and follow your notes."],
];
const townFaqs = faqs.filter((f) => !f.a.startsWith("PLACEHOLDER") && !/areas do you serve/i.test(f.q)).slice(0, 4);

export default async function AreaPage({ params }: { params: Promise<{ slug: string }> }) {
  const a = areaBySlug((await params).slug);
  if (!a) notFound();
  const home = a.name === site.city;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "House cleaning and commercial cleaning",
    provider: { "@type": "HouseCleaningService", name: site.name },
    areaServed: { "@type": "City", name: `${a.name}, PA` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero
        eyebrow={`${a.name}, PA`}
        title={`House and office cleaning in ${a.name}, PA`}
        intro={home ? `${site.name} is based in ${site.city}. We clean homes and businesses across town and the surrounding area.` : `${site.name} cleans homes and businesses in ${a.name} from our base in ${site.city}.`}
      >
        <div className="flex flex-wrap gap-3"><a href="/book/" className="btn-brand">Get my estimate & book</a><a href="/quote/" className="btn-outline">Commercial quote</a></div>
      </PageHero>

      {a.note && <section className="wrap pt-12"><p className="max-w-3xl text-lg">{a.note}</p></section>}

      <section className="wrap py-14">
        <h2 className="h-section text-brand">Home cleaning in {a.name}</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {residentialServices.map((s) => (
            <article key={s.title} className="card">
              <h3 className="font-display text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-muted">{s.body}</p>
            </article>
          ))}
        </div>
        <p className="mt-6"><a className="font-semibold text-brand-dark underline" href="/residential/">See what's included in every clean</a> · <a className="font-semibold text-brand-dark underline" href="/pricing/">Pricing</a></p>
      </section>

      <section className="bg-brand-light">
        <div className="wrap py-14">
          <h2 className="h-section text-brand">Commercial cleaning in {a.name}</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Tell us about your space and we'll send a written quote, after a walkthrough if needed. Nothing is booked until you accept it.</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {commercialServices.map((s) => <li key={s.title} className="flex items-start gap-3 rounded-2xl bg-white p-4"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-citrus"><CheckIcon className="h-4 w-4" /></span><span><strong>{s.title}</strong><br /><span className="text-muted">{s.body}</span></span></li>)}
          </ul>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="h-section text-brand">How booking works</h2>
        <ol className="mt-8 grid gap-6 md:grid-cols-3">
          {steps.map(([t, b], i) => <li key={t} className="card"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand font-bold text-white">{i + 1}</span><h3 className="mt-3 font-display text-xl font-extrabold">{t}</h3><p className="mt-1 text-muted">{b}</p></li>)}
        </ol>
      </section>

      <section className="bg-brand-light">
        <div className="wrap py-14">
          <h2 className="h-section text-brand">Questions from {a.name} customers</h2>
          <div className="mt-6 space-y-3">
            {townFaqs.map((f) => <details key={f.q} className="rounded-2xl bg-white p-4"><summary className="cursor-pointer font-semibold">{f.q}</summary><p className="mt-2 text-muted">{f.a}</p></details>)}
          </div>
          <p className="mt-4"><a className="font-semibold text-brand-dark underline" href="/faq/">More answers</a></p>
        </div>
      </section>

      <section className="wrap py-14">
        <h2 className="h-section text-brand">We also clean in</h2>
        <ul className="mt-6 flex flex-wrap gap-2">
          {others(a).map((o) => <li key={o.slug}><a href={`/areas/${o.slug}/`} className="block rounded-full bg-brand-light px-4 py-2 font-semibold text-brand-dark hover:bg-brand hover:text-white">{o.name}</a></li>)}
        </ul>
      </section>

      <CtaBand title={`Ready for a cleaner home or workplace in ${a.name}?`} />
    </>
  );
}
