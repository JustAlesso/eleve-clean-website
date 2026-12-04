import { areas } from "@/config/areas";
import { site, smsLink } from "@/config/site";
import { residentialServices, commercialServices, testimonials } from "@/config/content";
import { photos } from "@/config/photos";
import Photo from "@/components/Photo";
import QuickEstimate from "@/components/QuickEstimate";
import CtaBand from "@/components/CtaBand";
import Testimonials from "@/components/Testimonials";
import { PhoneIcon, ChatIcon, CheckIcon } from "@/components/Icons";

const steps = [
  { title: "Get your estimate", body: "Choose your home size and cleaning type to see a price range instantly. Businesses send a quick quote request." },
  { title: "We confirm", body: "We confirm your date, arrival window and final price by email." },
  { title: "Come home to clean", body: "Our team arrives on time, follows your notes, and checks every room before leaving." },
];

const promises = [
  "Clear prices confirmed before we start",
  "Your checklist and special requests followed",
  "Easy rescheduling up to 48 hours before",
  "A reminder email the day before",
];

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="wrap grid items-center gap-12 pb-12 pt-10 sm:pt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16 lg:pb-24 lg:pt-20">
          <div>
            <p className="eyebrow leading-relaxed">Residential &amp; commercial cleaning<span className="hidden sm:inline"> · </span><br className="sm:hidden" />{site.city}, {site.region}</p>
            <div className="rule-gold mt-5" />
            <h1 className="mt-6 font-display text-[2.9rem] font-semibold leading-[0.98] text-brand sm:text-7xl">
              Elevating the spaces you <em className="font-medium text-gold-dark">live</em> and <em className="font-medium text-gold-dark">work</em> in.
            </h1>
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-muted sm:text-xl">
              Thoughtful, detail-led cleaning for homes and workplaces across {site.city}, Collegeville, Malvern and the rest of {site.county}. See your home cleaning price in seconds and book online.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="/book/" className="btn-brand px-8 text-base">Book a clean</a>
              <a href="/quote/" className="btn-outline px-8 text-base">Request a quote</a>
            </div>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[15px]">
              <a href={`tel:${site.phoneHref}`} className="flex items-center gap-2 text-brand"><PhoneIcon className="h-4 w-4 text-gold-dark" />{site.phoneDisplay}</a>
              <a href={smsLink()} className="flex items-center gap-2 text-brand"><ChatIcon className="h-4 w-4 text-gold-dark" />Text us</a>
            </div>
          </div>
          <div className="relative">
            <Photo photo={photos.livingRoom} eager credit={false} imgClassName="aspect-[4/5] rounded-t-[999px] rounded-b-[2rem] shadow-[0_40px_80px_-40px_rgba(20,41,31,0.55)] sm:aspect-square lg:aspect-[20/19]" />
            <div className="relative -mt-28 px-3 sm:-mt-40 sm:px-10 lg:-ml-6 lg:-mt-60 lg:mr-10 lg:px-0">
              <QuickEstimate />
            </div>
          </div>
        </div>
      </section>

      {/* PROMISE STRIP */}
      <section className="border-y border-gold/40 bg-champagne">
        <ul className="wrap grid gap-x-8 gap-y-3 py-6 text-[15px] text-brand sm:grid-cols-2 lg:grid-cols-4">
          {promises.map((p) => <li key={p} className="flex items-center gap-3"><span className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold" />{p}</li>)}
        </ul>
      </section>

      {/* TWO PATHS */}
      <section className="bg-gradient-to-b from-ivory via-gold-soft/70 to-ivory">
      <div className="wrap py-20 lg:py-28">
        <p className="eyebrow">Our services</p>
        <h2 className="mt-4 h-section max-w-2xl text-brand">Two ways we care for your space</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-2">
          {[
            { href: "/residential/", photo: photos.bedroom, title: "For your home", body: "Regular, deep and move-out cleaning with an instant online estimate and easy booking.", items: residentialServices, cta: "Explore home cleaning" },
            { href: "/commercial/", photo: photos.boardroom, title: "For your business", body: "Offices, retail, medical and more. Tell us about your space and we'll send a tailored quote after review.", items: commercialServices, cta: "Explore commercial cleaning" },
          ].map((c) => (
            <a key={c.href} href={c.href} className="group overflow-hidden rounded-[2rem] bg-white shadow-[0_20px_50px_-30px_rgba(168,134,78,0.5)] ring-1 ring-gold/40 transition duration-500 hover:ring-gold hover:shadow-[0_30px_60px_-30px_rgba(168,134,78,0.6)]">
              <div className="overflow-hidden">
                <Photo photo={c.photo} credit={false} sizes={1200} imgClassName="aspect-[16/10] transition duration-700 group-hover:scale-[1.03]" />
              </div>
              <div className="border-t-[3px] border-gold bg-gradient-to-b from-gold-soft to-white p-7 sm:p-9">
                <h3 className="font-display text-3xl font-semibold text-brand">{c.title}</h3>
                <p className="mt-3 font-light text-muted">{c.body}</p>
                <ul className="mt-5 grid gap-2 text-[15px]">{c.items.slice(0, 3).map((s) => <li key={s.title} className="flex gap-2.5"><CheckIcon className="h-5 w-5 shrink-0 text-gold-dark" />{s.title}</li>)}</ul>
                <span className="mt-7 inline-flex items-center gap-2 text-sm font-medium uppercase tracking-[0.18em] text-brand">{c.cta} <span className="transition group-hover:translate-x-1">→</span></span>
              </div>
            </a>
          ))}
        </div>
      </div>
      </section>

      {/* GALLERY */}
      <section className="bg-champagne">
        <div className="wrap py-20 lg:py-28">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-end">
            <div>
              <p className="eyebrow">The ÉLEVÉ standard</p>
              <h2 className="mt-4 h-section text-brand">Spaces that feel lighter the moment you walk in.</h2>
            </div>
            <p className="max-w-xl text-lg font-light text-muted lg:justify-self-end">Kitchens that gleam, bathrooms that feel like a retreat, bedrooms ready to rest in and workplaces that make a good first impression. This is the finish we work to on every visit.</p>
          </div>
          <div className="mt-12 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
            {[
              { p: photos.kitchen, label: "Kitchens" },
              { p: photos.bathroom, label: "Bathrooms" },
              { p: photos.livingRoom, label: "Living spaces" },
              { p: photos.officeHall, label: "Workplaces" },
            ].map(({ p, label }, i) => (
              <div key={label} className={`relative overflow-hidden rounded-[1.5rem] ring-1 ring-gold/50 shadow-[0_20px_40px_-25px_rgba(168,134,78,0.6)] ${i % 2 ? "lg:mt-12" : ""}`}>
                <Photo photo={p} credit={false} sizes={800} imgClassName="aspect-[3/4]" />
                <span className="absolute bottom-3 left-3 rounded-full bg-gold px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-ink">{label}</span>
              </div>
            ))}
          </div>
          <p className="mt-6 text-[11px] tracking-wide text-muted/80">
            Illustrative photos from Unsplash by {[photos.kitchen, photos.bathroom, photos.livingRoom, photos.officeHall].map((p, i, a) => <span key={i}><a className="underline decoration-muted/30 underline-offset-2" href={p.credit!.href} rel="noopener" target="_blank">{p.credit!.name}</a>{i < a.length - 1 ? ", " : "."}</span>)}
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-brand text-ivory">
        <div className="wrap py-20 lg:py-28">
          <p className="eyebrow text-gold">Simple from the start</p>
          <h2 className="mt-4 h-section">How it works</h2>
          <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-12">
            {steps.map((s, i) => (
              <li key={s.title} className="border-t border-ivory/15 pt-6">
                <span className="font-display text-5xl font-medium italic text-gold">0{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl font-semibold">{s.title}</h3>
                <p className="mt-2 font-light text-ivory/75">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* PROMISES */}
      <section className="wrap grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-20 lg:py-28">
        <Photo photo={photos.bathroom} sizes={1200} imgClassName="aspect-[4/5] rounded-[2rem] sm:aspect-[5/4] lg:aspect-[4/5]" />
        <div>
          <p className="eyebrow">Our promise</p>
          <h2 className="mt-4 h-section text-brand">What you can count on</h2>
          <p className="mt-4 max-w-lg text-lg font-light text-muted">We're a local, owner-run {site.city} team. These are the standards every visit is held to.</p>
          <dl className="mt-10 grid gap-8 sm:grid-cols-2">
            {[
              ["Book in minutes", "Pick a date and time window online, any time of day."],
              ["Honest quotes", "Commercial and complex jobs are priced after a real review."],
              ["Easy to reach", "Call, text or send a message. A real person replies."],
              ["Done right", "A room-by-room check before we leave, following your notes."],
            ].map(([t, b]) => (
              <div key={t} className="rounded-2xl border border-gold/40 bg-gold-soft p-5">
                <dt className="font-display text-2xl font-semibold text-brand">{t}</dt>
                <dd className="mt-1.5 font-light text-muted">{b}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Testimonials items={testimonials} />

      {/* SERVICE AREA */}
      <section className="border-t border-gold/40 bg-champagne">
        <div className="wrap py-16 lg:py-20">
          <p className="eyebrow">Where we work</p>
          <h2 className="mt-4 h-section text-brand">Serving {site.city} and nearby</h2>
          <ul className="mt-8 flex flex-wrap gap-2.5">
            {areas.map((a) => <li key={a.slug}><a href={`/areas/${a.slug}/`} className="block rounded-full border border-gold/50 bg-white px-4 py-2 text-[15px] text-brand transition hover:border-gold hover:bg-gold hover:text-ink">{a.name}</a></li>)}
          </ul>
          <p className="mt-5 font-light text-muted">Nearby but not listed? <a className="text-brand underline underline-offset-4" href="/contact/">Ask us</a>.</p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
