"use client";
import { useState } from "react";
import { site } from "@/config/site";
import { MenuIcon, CloseIcon, PhoneIcon } from "./Icons";
import Logo from "./Logo";

export const nav = [
  { href: "/residential/", label: "Residential" },
  { href: "/commercial/", label: "Commercial" },
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/faq/", label: "FAQ" },
  { href: "/contact/", label: "Contact" },
];

export default function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-brand/10 bg-ivory/90 backdrop-blur-md">
      {site.isPlaceholder && (
        <div className="bg-ink px-4 py-1.5 text-center text-xs font-medium text-white/90">
          Preview site: phone number and prices are placeholders.
        </div>
      )}
      <div className="wrap flex h-[72px] items-center justify-between gap-4 lg:h-24">
        <a href="/" className="flex items-center gap-2" aria-label={`${site.name} home`}>
          <Logo />
        </a>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
          {nav.map((n) => (
            <a key={n.href} href={n.href} className="px-3 py-2 text-[13px] font-medium uppercase tracking-[0.16em] text-ink/75 transition hover:text-brand">
              {n.label}
            </a>
          ))}
        </nav>
        <div className="hidden items-center gap-2 lg:flex">
          <a href={`tel:${site.phoneHref}`} className="hidden items-center gap-1.5 whitespace-nowrap px-2 text-[15px] font-medium text-brand xl:flex">
            <PhoneIcon className="h-4 w-4" /> {site.phoneDisplay}
          </a>
          <a href="/quote/" className="btn-outline">Free quote</a>
          <a href="/book/" className="btn-brand">Book now</a>
        </div>
        <button className="rounded-lg p-2 text-ink lg:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Menu">
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-brand/10 bg-ivory lg:hidden" aria-label="Mobile">
          <div className="wrap flex flex-col py-3">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="border-b border-brand/5 px-2 py-3.5 font-display text-2xl font-semibold text-brand">
                {n.label}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-2">
              <a href="/book/" className="btn-brand">Book now</a>
              <a href="/quote/" className="btn-outline">Free quote</a>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
