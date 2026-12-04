import type { Photo as P } from "@/config/photos";
import Photo from "./Photo";

export default function PageHero({ title, intro, eyebrow, photo, children }: { title: string; intro?: string; eyebrow?: string; photo?: P; children?: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden border-b border-brand/10 bg-ivory-deep/60">
      <div className={`wrap py-14 sm:py-20 ${photo ? "grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16" : ""}`}>
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <div className={`rule-gold ${eyebrow ? "mt-4" : ""}`} />
          <h1 className="mt-5 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.02] text-brand sm:text-6xl">{title}</h1>
          {intro && <p className="mt-5 max-w-2xl text-lg font-light leading-relaxed text-muted sm:text-xl">{intro}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
        {photo && <Photo photo={photo} eager imgClassName="aspect-[4/3] rounded-[2rem] shadow-[0_30px_60px_-30px_rgba(20,41,31,0.45)] lg:aspect-[5/4]" />}
      </div>
    </section>
  );
}
