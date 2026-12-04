import { site } from "@/config/site";
type T = { name: string; town: string; text: string; rating: number; source?: string };
export default function Testimonials({ items }: { items: T[] }) {
  return (
    <section className="wrap py-16">
      <h2 className="h-section">What customers say</h2>
      {items.length === 0 ? (
        <div className="mt-6 grid items-center gap-6 rounded-3xl border-2 border-dashed border-brand/30 p-8 md:grid-cols-[1fr_auto]">
          <div>
            <p className="font-display text-2xl font-extrabold">We're a new local business, and we'd rather earn reviews than invent them.</p>
            <p className="mt-2 text-muted">Reviews from real {site.city}-area customers will appear here, along with our Google rating.</p>
          </div>
          <a href="/book/" className="btn-brand">Be one of our first customers</a>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {items.map((t) => (
            <figure key={t.name + t.text.slice(0, 10)} className="card">
              <div className="text-citrus-dark" aria-label={`${t.rating} out of 5 stars`}>{"★".repeat(t.rating)}<span className="text-ink/20">{"★".repeat(5 - t.rating)}</span></div>
              <blockquote className="mt-3 text-lg">“{t.text}”</blockquote>
              <figcaption className="mt-4 font-semibold">{t.name} · <span className="font-normal text-muted">{t.town}</span>{t.source && <span className="text-sm text-muted"> · via {t.source}</span>}</figcaption>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
