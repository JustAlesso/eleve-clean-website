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
          <p className="rounded-lg bg-citrus/40 px-4 py-3 text-base">Owner: replace this section with your own story, such as why you started the business, your experience, and who's on the team. Real details and a photo of you build trust fastest.</p>
          <h2 className="h-section">How we work</h2>
          <p className="text-muted">Clear prices before we start. Arriving in the window we promised. Following your notes, every visit. Answering messages quickly, by phone, email or WhatsApp.</p>
          <p className="text-muted">For businesses, we visit before quoting, put the scope in writing, and keep one point of contact for every site.</p>
        </div>
        <HomeScene className="w-full" />
      </section>
      <CtaBand />
    </>
  );
}
