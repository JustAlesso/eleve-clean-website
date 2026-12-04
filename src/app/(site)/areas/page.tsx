import type { Metadata } from "next";
import { areas } from "@/config/areas";
import { site } from "@/config/site";
import PageHero from "@/components/PageHero";
import CtaBand from "@/components/CtaBand";

export const metadata: Metadata = {
  title: "Areas We Serve",
  description: `Cleaning services in ${site.city} and nearby towns in Chester and Montgomery County, PA.`,
  alternates: { canonical: "/areas/" },
};

export default function Areas() {
  return (
    <>
      <PageHero eyebrow="Service area" title="Areas we serve" intro={`We're based in ${site.city} and clean homes and businesses in these towns. Nearby but not listed? Ask us.`} />
      <section className="wrap py-14">
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {areas.map((a) => (
            <li key={a.slug}><a href={`/areas/${a.slug}/`} className="card flex items-center justify-between hover:border-brand"><span className="font-display text-xl font-extrabold">{a.name}</span><span className="text-sm text-muted">{a.zips.join(", ")}</span></a></li>
          ))}
        </ul>
        <p className="mt-6 text-muted">Not sure if we reach you? <a className="font-semibold text-brand-dark underline" href="/contact/">Contact us</a>.</p>
      </section>
      <CtaBand />
    </>
  );
}
