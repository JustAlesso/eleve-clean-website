import { site, whatsappLink } from "@/config/site";
import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="bg-brand-dark text-white">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-lg font-semibold text-white">{site.slogan}</p>
          <p className="mt-2 max-w-xs text-white/75">{site.tagline}.</p>
        </div>
        <div>
          <h3 className="font-bold">Services</h3>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><a href="/residential/">House cleaning</a></li>
            <li><a href="/residential/#deep">Deep cleaning</a></li>
            <li><a href="/residential/#move">Move-in / move-out</a></li>
            <li><a href="/commercial/">Office & commercial</a></li>
            <li><a href="/pricing/">Pricing</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">Company</h3>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><a href="/about/">About us</a></li>
            <li><a href="/reviews/">Reviews</a></li>
            <li><a href="/areas/">Areas we serve</a></li>
            <li><a href="/faq/">FAQ</a></li>
            <li><a href="/contact/">Contact</a></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">Get in touch</h3>
          <ul className="mt-3 space-y-2 text-white/80">
            <li><a href={`tel:${site.phoneHref}`}>{site.phoneDisplay}</a></li>
            {site.email && <li><a href={`mailto:${site.email}`}>{site.email}</a></li>}
            <li><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">WhatsApp us</a></li>
            <li>{site.city}, {site.region} · {site.county}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="wrap flex flex-col gap-2 py-5 text-sm text-white/60 sm:flex-row sm:justify-between">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>Serving {site.city} and {site.county}, Pennsylvania</span>
        </div>
      </div>
    </footer>
  );
}
