import type { Metadata } from "next";
import { residentialServices } from "@/config/content";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";
import { HomeScene } from "@/components/Illustrations";
import { CheckIcon } from "@/components/Icons";

export const metadata: Metadata = {
  title: "House Cleaning in Phoenixville, PA",
  description: "Standard, deep and move-in/move-out house cleaning in Phoenixville and Chester County. Instant online estimates and easy booking.",
};

const ids = ["standard", "deep", "move", "construction"];
const checklist = {
  "Kitchen": ["Counters and backsplash wiped", "Sink scrubbed and shined", "Appliance exteriors and microwave inside", "Floors vacuumed and mopped"],
  "Bathrooms": ["Toilets, tubs and showers scrubbed", "Mirrors and fixtures polished", "Sinks and counters disinfected", "Floors washed"],
  "Bedrooms & living areas": ["Dusting of reachable surfaces", "Beds made (linens changed on request)", "Vacuuming of carpets and rugs", "Trash emptied"],
};

export default function Residential() {
  return (
    <>
      <PageHero title={`House cleaning in ${site.city} and ${site.county}`} intro="Choose a one-time clean or a recurring schedule. See your price range instantly, then pick a date that suits you.">
        <div className="flex flex-wrap gap-3"><a href="/book/" className="btn-brand">Get my estimate & book</a><a href="/pricing/" className="btn border-2 border-brand text-brand-dark">See pricing</a></div>
      </PageHero>
      <section className="wrap grid gap-6 py-16 md:grid-cols-2">
        {residentialServices.map((s, i) => (
          <article key={s.title} id={ids[i]} className="card scroll-mt-32">
            <h2 className="font-display text-2xl font-extrabold">{s.title}</h2>
            <p className="mt-2 text-muted">{s.body}</p>
            <div className="mt-4 flex flex-wrap gap-2">{s.tags.map((t) => <span key={t} className="rounded-full bg-brand-light px-3 py-1 text-sm font-semibold text-brand-dark">{t}</span>)}</div>
          </article>
        ))}
      </section>
      <section className="bg-brand-light">
        <div className="wrap grid items-start gap-10 py-16 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <h2 className="h-section">What's included in a standard clean</h2>
            <div className="mt-8 grid gap-6 sm:grid-cols-3">
              {Object.entries(checklist).map(([room, items]) => (
                <div key={room}>
                  <h3 className="font-display text-lg font-extrabold">{room}</h3>
                  <ul className="mt-3 space-y-2 text-[15px]">{items.map((x) => <li key={x} className="flex gap-2"><CheckIcon className="h-5 w-5 shrink-0 text-brand-mid" />{x}</li>)}</ul>
                </div>
              ))}
            </div>
            <p className="mt-6 text-muted">Deep and move-out cleans add baseboards, doors, inside cabinets and appliances, and more detailed scrubbing.</p>
          </div>
          <HomeScene className="w-full" />
        </div>
      </section>
      <CtaBand title="See your price in under a minute" body="Answer a few questions about your home and get an instant estimate. No payment needed to request a booking." />
    </>
  );
}
