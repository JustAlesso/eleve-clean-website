import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "@/config/site";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileActionBar from "@/components/MobileActionBar";

export const metadata: Metadata = {
  title: {
    default: `${site.name} | House & Office Cleaning in Phoenixville, PA`,
    template: `%s | ${site.name}`,
  },
  description:
    "Residential and commercial cleaning in Phoenixville and Chester County, PA. Get an instant home cleaning estimate or request a free commercial quote.",
};

export const viewport: Viewport = { themeColor: "#0d5c46", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HouseCleaningService",
    name: site.name,
    telephone: site.phoneHref,
    email: site.email,
    areaServed: site.serviceAreas.map((a) => ({ "@type": "City", name: `${a}, PA` })),
    address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: site.region, addressCountry: "US" },
  };
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body className="font-sans pb-[76px] md:pb-0">
        <Header />
        <main>{children}</main>
        <Footer />
        <MobileActionBar />
      </body>
    </html>
  );
}
