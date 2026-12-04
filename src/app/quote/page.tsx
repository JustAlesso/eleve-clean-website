import type { Metadata } from "next";
import QuoteForm from "@/components/QuoteForm";
import { OfficeScene } from "@/components/Illustrations";
export const metadata: Metadata = { title: "Free Commercial Cleaning Quote", description: "Request a free commercial or office cleaning quote in Phoenixville and Chester County, PA." };
export default function Quote() {
  return (
    <section className="bg-brand-light/60">
      <div className="wrap grid gap-10 py-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Request a free quote</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">For offices, commercial spaces, post-construction and other custom jobs. We review every request and reply with a written quote, usually within one to two business days.</p>
          <p className="mt-2 text-[15px]">Cleaning your home? <a href="/book/" className="font-semibold text-brand-dark underline">Get an instant estimate</a>.</p>
          <div className="mt-8"><QuoteForm /></div>
        </div>
        <aside className="hidden lg:block"><div className="sticky top-32 space-y-4"><OfficeScene className="w-full" /><div className="card"><h2 className="font-display text-lg font-extrabold">What happens next</h2><ol className="mt-3 list-decimal space-y-2 pl-5 text-[15px] text-muted"><li>We review your details</li><li>We may arrange a short walkthrough</li><li>You get a written quote by email</li><li>Accept online and pick a start date</li></ol></div></div></aside>
      </div>
    </section>
  );
}
