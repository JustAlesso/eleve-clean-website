import { areas } from "@/config/areas";
import type { Metadata } from "next";
import { site, smsLink } from "@/config/site";
import PageHero from "@/components/PageHero";
import ContactForm from "@/components/ContactForm";
import { PhoneIcon, ChatIcon, MailIcon, PinIcon } from "@/components/Icons";
export const metadata: Metadata = { title: "Contact Us", description: `Contact ${site.name} in ${site.city}, PA by phone, text or message.` };
export default function Contact() {
  const row = "flex items-center gap-3 rounded-2xl border border-brand/15 bg-white p-4 font-semibold";
  return (
    <>
      <PageHero eyebrow="Get in touch" title="Contact us" intro="Questions, callbacks or anything else. We usually reply within a few business hours." />
      <section className="wrap grid gap-10 py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-3">
          <a href={`tel:${site.phoneHref}`} className={row}><PhoneIcon className="h-6 w-6 text-brand" />{site.phoneDisplay}</a>
          <a href={smsLink()} className={row}><ChatIcon className="h-6 w-6 text-brand" />Text us at {site.phoneDisplay}</a>
          <a href="/eleve-clean.vcf" download className="block px-1 text-sm font-semibold text-brand-dark underline">Save our number to your contacts, so you know it's us when we call</a>
          {site.email && <a href={`mailto:${site.email}`} className={row}><MailIcon className="h-6 w-6 text-brand" />{site.email}</a>}
          <div className={row}><PinIcon className="h-6 w-6 text-brand" />{site.city}, {site.region} · {site.county}</div>
          <div className="rounded-2xl border border-gold/40 bg-gold-soft p-5">
            <h2 className="font-display text-lg font-extrabold">Office hours</h2>
            <ul className="mt-2 space-y-1">{site.hours.map((h) => <li key={h.days} className="flex justify-between gap-4"><span>{h.days}</span><span className="font-semibold">{h.time}</span></li>)}</ul>
          </div>
          <div className="rounded-2xl border border-gold/40 bg-gold-soft p-5">
            <h2 className="font-display text-lg font-extrabold">Service area</h2>
            <p className="mt-2 text-muted">{areas.map((a, i) => <span key={a.slug}>{i > 0 && ", "}<a className="underline" href={`/areas/${a.slug}/`}>{a.name}</a></span>)}.</p>
          </div>
        </div>
        <div>
          <h2 className="h-section text-brand">Send a message</h2>
          <div className="mt-6"><ContactForm /></div>
        </div>
      </section>
    </>
  );
}
