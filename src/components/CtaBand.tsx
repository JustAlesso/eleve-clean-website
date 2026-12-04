import { site, whatsappLink } from "@/config/site";
import { PhoneIcon, ChatIcon } from "./Icons";
export default function CtaBand({ title = "Ready for a cleaner home or workplace?", body = "Get an instant estimate for your home in about a minute, or tell us about your business for a free quote." }: { title?: string; body?: string }) {
  return (
    <section className="bg-citrus">
      <div className="wrap grid items-center gap-8 py-14 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="h-section text-ink">{title}</h2>
          <p className="mt-3 max-w-xl text-lg text-ink/80">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <a href="/book/" className="btn-brand">Book a home clean</a>
          <a href="/quote/" className="btn border-2 border-ink text-ink hover:bg-ink/5">Commercial quote</a>
          <a href={`tel:${site.phoneHref}`} className="btn border-2 border-ink text-ink hover:bg-ink/5"><PhoneIcon />Call</a>
          <a href={whatsappLink()} target="_blank" rel="noopener noreferrer" className="btn-wa"><ChatIcon />WhatsApp</a>
        </div>
      </div>
    </section>
  );
}
