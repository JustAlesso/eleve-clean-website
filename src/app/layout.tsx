import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { site } from "@/config/site";
import { areas } from "@/config/areas";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | House & Office Cleaning in Phoenixville, PA`,
    template: `%s | ${site.name}`,
  },
  description:
    "Residential and commercial cleaning in Phoenixville and Chester County, PA. Get an instant home cleaning estimate or request a free commercial quote.",
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: site.name, locale: "en_US", url: "./" },
  // Google Search Console: paste the code from its "HTML tag" option into Vercel as NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION } } : {}),
};

export const viewport: Viewport = { themeColor: "#1f3d34", width: "device-width", initialScale: 1 };

// Opening hours for Google, from the same list shown on the site
const dayCodes: Record<string, string[]> = { "Monday – Friday": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], Saturday: ["Saturday"], Sunday: ["Sunday"] };
const to24 = (t: string) => { const m = t.trim().match(/^(\d{1,2}):(\d{2}) (AM|PM)$/); if (!m) return null; let h = Number(m[1]) % 12; if (m[3] === "PM") h += 12; return `${String(h).padStart(2, "0")}:${m[2]}`; };
const openingHours = site.hours.flatMap((h) => {
  const [a, b] = h.time.split("–").map((x) => to24(x));
  return a && b && dayCodes[h.days] ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: dayCodes[h.days], opens: a, closes: b }] : [];
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HouseCleaningService",
    "@id": `${site.url}/#business`,
    name: site.name,
    slogan: site.slogan,
    url: site.url,
    // phone and email are only published once they are the real ones
    ...(site.isPlaceholder ? {} : { telephone: site.phoneHref }),
    ...(site.email ? { email: site.email } : {}),
    areaServed: areas.map((a) => ({ "@type": "City", name: `${a.name}, PA` })),
    address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, postalCode: "19460", addressCountry: "US" },
    openingHoursSpecification: openingHours,
    sameAs: Object.values(site.social).filter(Boolean),
  };
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="font-sans">
        {children}
        {process.env.VERCEL && (
          <>
            {/* Vercel Web Analytics: page views only, no cookies. Admin pages and private booking links are never counted. */}
            <Script id="va-init" strategy="afterInteractive">{`window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};window.va('beforeSend',function(e){var p=new URL(e.url).pathname;if(p.indexOf('/admin')===0||p.indexOf('/manage')===0)return null;e.url=e.url.split('?')[0];return e;});`}</Script>
            <Script src="/_vercel/insights/script.js" strategy="afterInteractive" />
          </>
        )}
      </body>
    </html>
  );
}
