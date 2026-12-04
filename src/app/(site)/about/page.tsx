import type { Metadata } from "next";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { HomeScene } from "@/components/Illustrations";

export const metadata: Metadata = { title: "About Us", description: `A local cleaning company serving ${site.city} and ${site.county}, PA.` };

export default function About() {
  return (
    <>
      <PageHero title={`A local cleaning team for ${site.city}`} intro={`We clean homes and workplaces across ${site.county}, and we run the business the way we'd want a cleaner to treat us.`} />
      <section className="wrap grid items-center gap-10 py-16 lg:grid-cols-2">
        <div className="space-y-4 text-lg">
          <h2 className="h-section">Meet Joy, our founder</h2>
          <p>Hi, I'm Joy, and I started Eleve Clean &amp; Co. because I believe a clean space does more than look good. It changes how you feel the moment you walk through the door.</p>
          <p className="text-muted">That's where our name comes from. We elevate every home and workplace we clean, from a family kitchen to an office space.</p>
          <p className="text-muted">This is a local, owner-run business. When you call, text or email, you'll usually reach me directly, and every booking and quote request comes straight to me. I can't wait to elevate your space.</p>
          <h2 className="h-section">How we work</h2>
          <p className="text-muted">Clear prices before we start. Arriving in the window we promised. Following your notes, every visit. Answering messages quickly, by phone, text or email.</p>
          <p className="text-muted">For businesses, we visit before quoting, put the scope in writing, and keep one point of contact for every site.</p>
        </div>
        <HomeScene className="w-full" />
      </section>
      <CtaBand />
    </>
  );
}
