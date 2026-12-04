import type { Metadata } from "next";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";

// About-page photo. Free stock photo (Unsplash License), not Joy. To use your own
// photo instead, put it in /public (e.g. /public/joy.jpg), set src to "/joy.jpg"
// and credit to null.
const photo = {
  src: "https://images.unsplash.com/photo-1758273238795-c284e5ae09b6?fm=jpg&q=70&w=1200&auto=format&fit=crop",
  alt: "A smiling woman in yellow gloves cleaning a bright living room",
  credit: { name: "Vitaly Gariev", href: "https://unsplash.com/photos/woman-with-headphones-happily-cleaning-with-yellow-gloves-Uvf-sHh0eAY" } as { name: string; href: string } | null,
};

export const metadata: Metadata = { title: "About Us", description: `A local cleaning company serving ${site.city} and ${site.county}, PA.` };

export default function About() {
  return (
    <>
      <PageHero eyebrow="About us" title={`A local cleaning team for ${site.city}`} intro={`We clean homes and workplaces across ${site.county}, and we run the business the way we'd want a cleaner to treat us.`} />
      <section className="wrap grid items-center gap-10 py-16 lg:grid-cols-2">
        <div className="space-y-4 text-lg">
          <h2 className="h-section text-brand">Meet Joy, our founder</h2>
          <p>Hi, I'm Joy, and I started Eleve Clean &amp; Co. because I believe a clean space does more than look good. It changes how you feel the moment you walk through the door.</p>
          <p className="text-muted">That's where our name comes from. We elevate every home and workplace we clean, from a family kitchen to an office space.</p>
          <p className="text-muted">This is a local, owner-run business. When you call, text or email, you'll usually reach me directly, and every booking and quote request comes straight to me. I can't wait to elevate your space.</p>
          <h2 className="h-section text-brand">How we work</h2>
          <p className="text-muted">Clear prices before we start. Arriving in the window we promised. Following your notes, every visit. Answering messages quickly, by phone, text or email.</p>
          <p className="text-muted">For businesses, we visit before quoting, put the scope in writing, and keep one point of contact for every site.</p>
        </div>
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.src} alt={photo.alt} width={1200} height={800} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover shadow-lg" />
          {photo.credit && <figcaption className="mt-2 text-xs text-muted">Photo: <a className="underline" href={photo.credit.href} rel="noopener" target="_blank">{photo.credit.name}</a> on Unsplash</figcaption>}
        </figure>
      </section>
      <CtaBand />
    </>
  );
}
