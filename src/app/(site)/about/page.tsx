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
          <p>Hi, I'm Joy. I started {site.name} because I believe a clean space does more than look good. It changes how you feel the moment you walk through the door.</p>
          <p className="text-muted">You know the feeling: fresh air instead of clutter, counters that shine, a bed that looks like it's waiting for you. That's what <em>élevé</em> means to me. It's French for "raised" or "elevated", and it's the standard I hold every clean to, whether it's a family home in {site.city} or an office across {site.county}.</p>
          <p className="text-muted">I care about the details other people skip: the baseboards, the light switches, the corners behind the door. I care about your trust too. Your home is personal, so we treat it with respect, follow your notes, and leave it better than we found it, every visit.</p>
          <p className="text-muted">This is a local, owner-run business. When you call or text {site.phoneDisplay}, you'll usually reach me directly, and every booking and quote request comes straight to me.</p>
          <p className="font-semibold">I can't wait to elevate your space. <span className="block font-normal text-muted">Joy, Founder</span></p>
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
