import { site } from "@/config/site";
type T = { name: string; town: string; text: string; rating: number; source?: string };
export default function Testimonials({ items }: { items: T[] }) {
  return (
    <section className="wrap py-20 lg:py-24">
      <p className="eyebrow">Kind words</p>
      <h2 className="mt-4 h-section text-brand">What customers say</h2>
      {items.length === 0 ? (
        <div className="mt-6 grid items-center gap-6 rounded-[2rem] border border-gold/50 bg-white p-8 sm:p-10 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-3xl font-semibold text-brand">We're a new local business, and we'd rather earn reviews than invent them.</p>
            <p className="mt-3 font-light text-muted">Reviews from real {site.city}-area customers will appear here, along with our Google rating.</p>
          </div>
          <a href="/book/" className="btn-brand">Be one of our first customers</a>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <figure key={t.name + t.text.slice(0, 10)} className="card">
              <div className="text-citrus-dark" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}<span className="text-ink/20">{"★".repeat(5 - t.rating)}</span></div>
              <blockquote className="mt-3 font-display text-2xl italic leading-snug text-brand">“{t.text}”</blockquote>
              <figcaption className="mt-4 font-semibold">{t.name} · <span className="font-normal text-muted">{t.town}</span>{t.source && <span className="text-sm text-muted"> · via {t.source}</span>}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
