import { site, smsLink } from "@/config/site";
import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="bg-brand-dark text-ivory">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-6 max-w-xs font-display text-2xl italic leading-snug text-ivory">{site.slogan}</p>
          <p className="mt-3 max-w-xs text-sm font-light text-ivory/65">{site.tagline}.</p>
        </div>
        <div>
          <h3 className="eyebrow text-gold">Services</h3>
          <ul className="mt-4 space-y-2.5 font-light text-ivory/80">
            <li><a href="/residential/">House cleaning</a></li>
            <li><a href="/residential/#deep">Deep cleaning</a></li>
            <li><a href="/residential/#move">Move-in / move-out</a></li>
            <li><a href="/commercial/">Office & commercial</a></li>
            <li><a href="/pricing/">Pricing</a></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-gold">Company</h3>
          <ul className="mt-4 space-y-2.5 font-light text-ivory/80">
            <li><a href="/about/">About us</a></li>
            <li><a href="/reviews/">Reviews</a></li>
            <li><a href="/areas/">Areas we serve</a></li>
            <li><a href="/faq/">FAQ</a></li>
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow text-gold">Get in touch</h3>
          <ul className="mt-4 space-y-2.5 font-light text-ivory/80">
            <li><a href={`tel:${site.phoneHref}`}>{site.phoneDisplay}</a></li>
            {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
            <li><a href={smsLink()}>Text us</a></li>
            <li>{site.city}, {site.region} · {site.county}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-ivory/10">
        <div className="wrap flex flex-col gap-2 py-5 text-sm text-ivory/50 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>Serving {site.city} and {site.county}, Pennsylvania</span>
        </div>
        {/* right padding keeps the text clear of the floating chat button on phones */}
        <div className="wrap pb-5">
          <p className="pr-24 text-xs text-ivory/50">{site.name} is a trade name of {site.legalEntity}.</p>
        </div>
      </div>
    </footer>
  );
}
