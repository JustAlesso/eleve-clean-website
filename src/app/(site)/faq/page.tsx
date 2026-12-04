import type { Metadata } from "next";
import { faqs } from "@/config/content";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
export const metadata: Metadata = { title: "Frequently Asked Questions" };
export default function Faq() {
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.filter((f) => !f.a.startsWith("PLACEHOLDER")).map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <PageHero eyebrow="Questions" title="Frequently asked questions" intro="Can't find your answer? Call, text or message us." />
      <section className="wrap max-w-3xl py-14">
        <div className="divide-y divide-brand/15 rounded-2xl border border-brand/15 bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                {f.q}<span className="text-2xl text-brand transition group-open:rotate-45">+</span>
              </summary>
              <p className={`mt-3 ${f.a.startsWith("PLACEHOLDER") ? "rounded-lg bg-citrus/40 px-3 py-2 text-ink" : "text-muted"}`}>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
      <CtaBand />
    </>
  );
}
