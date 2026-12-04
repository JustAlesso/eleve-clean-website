import { areas } from "@/config/areas";
import { site, whatsappLink } from "@/config/site";
import { residentialServices, commercialServices, testimonials } from "@/config/content";
import { HomeScene, OfficeScene } from "@/components/Illustrations";
import QuickEstimate from "@/components/QuickEstimate";
import CtaBand from "@/components/CtaBand";
import Testimonials from "@/components/Testimonials";
import { PhoneIcon, ChatIcon, CheckIcon, CalendarIcon, QuoteIcon, SparkIcon } from "@/components/Icons";

const steps = [
  { icon: CalendarIcon, title: "Get your estimate", body: "Choose your home size and cleaning type to see a price range instantly. Businesses send a quick quote request." },
  { icon: CheckIcon, title: "We confirm", body: "We confirm your date, arrival window and final price by email, with WhatsApp updates if you like." },
  { icon: SparkIcon, title: "Come home to clean", body: "Our team arrives on time, follows your notes, and checks every room before leaving." },
];

const promises = [
  "Clear prices confirmed before we start",
  "Your checklist and special requests followed",
  "Easy rescheduling up to 48 hours before",
  "Reminders by email, and WhatsApp if you choose",
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden bg-brand-light">
        <div className="wrap grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-semibold text-brand-dark">
              <span className="h-2 w-2 rounded-full bg-brand-mid" /> Now booking in {site.city} & {site.county}
            </p>
            <h1 className="mt-5 font-display text-[2.6rem] font-black leading-[1.03] text-ink sm:text-6xl">
              {site.slogan}
            </h1>
            <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">
              {site.name} provides residential and commercial cleaning across {site.city}, Collegeville, Malvern and the rest of {site.county}. See your home cleaning price in seconds and book online.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="/book/" className="btn-brand text-lg">Book now</a>
              <a href="/quote/" className="btn border-2 border-brand text-lg text-brand-dark hover:bg-white">Get a free quote</a>
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[15px] font-semibold">
              <a href={`tel:${site.phoneHref}`} className="flex items-center gap-1.5 text-brand-dark"><PhoneIcon className="h-4 w-4" />Call {site.phoneDisplay}</a>
              <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-[#178246]"><ChatIcon className="h-4 w-4" />Message on WhatsApp</a>
            </div>
          </div>
          <div className="relative">
            <HomeScene className="w-full drop-shadow-sm" />
            <div className="relative -mt-16 px-2 sm:-mt-24 sm:px-8 lg:-mt-32 lg:px-6">
              <QuickEstimate />
            </div>
          </div>
        </div>
      </section>

      {/* TWO PATHS */}
      <section className="wrap py-16 lg:pt-24">
        <h2 className="h-section max-w-2xl">Two ways we help</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <a href="/residential/" className="group overflow-hidden rounded-3xl border border-brand/15 bg-white transition hover:border-brand">
            <div className="bg-brand-light p-4"><HomeScene className="mx-auto h-48 w-auto" /></div>
            <div className="p-6">
              <h3 className="font-display text-2xl font-extrabold">For your home</h3>
              <p className="mt-2 text-muted">Regular, deep and move-out cleaning with an instant online estimate and easy booking.</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">{residentialServices.slice(0, 3).map((s) => <li key={s.title} className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-brand-mid" />{s.title}</li>)}</ul>
              <span className="mt-5 inline-flex font-bold text-brand-dark group-hover:underline">See home cleaning →</span>
            </div>
          </a>
          <a href="/commercial/" className="group overflow-hidden rounded-3xl border border-brand/15 bg-white transition hover:border-brand">
            <div className="bg-brand p-4"><OfficeScene className="mx-auto h-48 w-auto" /></div>
            <div className="p-6">
              <h3 className="font-display text-2xl font-extrabold">For your business</h3>
              <p className="mt-2 text-muted">Offices, retail, medical and more. Tell us about your space and we'll send a tailored quote after review.</p>
              <ul className="mt-4 grid gap-1.5 text-[15px]">{commercialServices.slice(0, 3).map((s) => <li key={s.title} className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-brand-mid" />{s.title}</li>)}</ul>
              <span className="mt-5 inline-flex font-bold text-brand-dark group-hover:underline">See commercial cleaning →</span>
            </div>
          </a>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-brand text-white">
        <div className="wrap py-16">
          <h2 className="h-section">How it works</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="relative">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-citrus text-ink"><s.icon className="h-7 w-7" /></div>
                <h3 className="mt-4 font-display text-xl font-extrabold">{i + 1}. {s.title}</h3>
                <p className="mt-2 text-white/80">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROMISES */}
      <section className="wrap grid items-center gap-10 py-16 lg:grid-cols-2">
        <div>
          <h2 className="h-section">What you can count on</h2>
          <p className="mt-3 max-w-lg text-lg text-muted">We're a local {site.city} team. These are the standards every visit is held to.</p>
          <ul className="mt-6 grid gap-3">
            {promises.map((p) => <li key={p} className="flex items-start gap-3 text-lg"><span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-citrus"><CheckIcon className="h-4 w-4" /></span>{p}</li>)}
          </ul>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-brand-light p-6"><CalendarIcon className="h-8 w-8 text-brand" /><h3 className="mt-3 font-display text-xl font-extrabold">Book in minutes</h3><p className="mt-1 text-muted">Pick a date and time window online, any time of day.</p></div>
          <div className="rounded-3xl bg-citrus/50 p-6"><QuoteIcon className="h-8 w-8 text-brand-dark" /><h3 className="mt-3 font-display text-xl font-extrabold">Honest quotes</h3><p className="mt-1 text-muted">Commercial and complex jobs are priced after a real review.</p></div>
          <div className="rounded-3xl bg-citrus/50 p-6"><ChatIcon className="h-8 w-8 text-brand-dark" /><h3 className="mt-3 font-display text-xl font-extrabold">Easy to reach</h3><p className="mt-1 text-muted">Call, email or WhatsApp. A real person replies.</p></div>
          <div className="rounded-3xl bg-brand-light p-6"><SparkIcon className="h-8 w-8 text-brand" /><h3 className="mt-3 font-display text-xl font-extrabold">Done right</h3><p className="mt-1 text-muted">A room-by-room check before we leave, following your notes.</p></div>
        </div>
      </section>

      <Testimonials items={testimonials} />

      {/* SERVICE AREA */}
      <section className="bg-brand-light">
        <div className="wrap py-14">
          <h2 className="h-section">Serving {site.city} and nearby</h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {areas.map((a) => <li key={a.slug}><a href={`/areas/${a.slug}/`} className="block rounded-full bg-white px-4 py-2 font-semibold text-brand-dark hover:bg-brand hover:text-white">{a.name}</a></li>)}
          </ul>
          <p className="mt-4 text-muted">Nearby but not listed? <a className="font-semibold text-brand-dark underline" href="/contact/">Ask us</a>.</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
