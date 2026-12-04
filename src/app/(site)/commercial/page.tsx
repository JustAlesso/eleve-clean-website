import type { Metadata } from "next";
import { commercialServices } from "@/config/content";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { photos } from "@/config/photos";
import Photo from "@/components/Photo";
import { CheckIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Commercial & Office Cleaning in Phoenixville, PA",
  description: "Office and commercial cleaning in Phoenixville and Chester County. Tell us about your facility and get a free, reviewed quote.",
};

const process = [
  ["Tell us about your space", "Facility type, size, restrooms and how often you'd like cleaning."],
  ["We review and walk through", "We look at the details and, for most sites, arrange a short walkthrough."],
  ["Get a written quote", "A clear scope and price by email. Accept it online when you're ready."],
  ["Cleaning starts", "On your schedule, including after hours, with one point of contact."],
];

export default function Commercial() {
  return (
    <>
      <PageHero eyebrow="Commercial cleaning" photo={photos.boardroom} title={`Commercial cleaning in ${site.city} and ${site.county}`} intro="Every business is different, so we don't guess at prices. Tell us about your facility and we'll send a quote built for it.">
        <div className="flex flex-wrap gap-3"><a href="/quote/" className="btn-brand">Request a free quote</a><a href={`tel:${site.phoneHref}`} className="btn-outline">Call {site.phoneDisplay}</a></div>
      </PageHero>
      <section className="bg-gradient-to-b from-ivory via-gold-soft/70 to-ivory"><div className="wrap py-16">
        <h2 className="h-section text-brand">Facilities we clean</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {commercialServices.map((s) => (
            <article key={s.title} className="card-champagne"><h3 className="font-display text-2xl font-semibold text-brand">{s.title}</h3><p className="mt-2 font-light text-muted">{s.body}</p></article>
          ))}
        </div>
      </div></section>
      <section className="bg-brand text-ivory">
        <div className="wrap grid items-center gap-10 py-16 lg:grid-cols-2">
          <div>
            <h2 className="h-section text-ivory">How commercial quotes work</h2>
            <ol className="mt-8 space-y-6">
              {process.map(([t, b], i) => (
                <li key={t} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold font-display text-xl italic text-gold">{i + 1}</span>
                  <div><h3 className="font-display text-2xl font-semibold">{t}</h3><p className="font-light text-ivory/75">{b}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <Photo photo={photos.officeHall} sizes={1000} imgClassName="aspect-[4/5] rounded-[2rem]" className="[&_figcaption]:text-ivory/60" />
        </div>
      </section>
      <section className="bg-champagne"><div className="wrap py-16">
        <h2 className="h-section text-brand">Built for businesses</h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {["Flexible schedules, including evenings and weekends", "Written scope of work for every site", "Monthly invoicing on agreed terms", "Secure online payment links", "Supply restocking available", "One contact for questions and changes"].map((x) => (
            <li key={x} className="flex gap-3 text-lg"><CheckIcon className="mt-1 h-5 w-5 shrink-0 text-gold-dark" />{x}</li>
          ))}
        </ul>
      </div></section>
      <CtaBand title="Get a quote for your facility" body="It takes about two minutes. We'll review it and get back to you within one to two business days." />
    </>
  );
}
