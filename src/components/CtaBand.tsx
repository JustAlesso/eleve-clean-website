import { site } from "@/config/site";
import { PhoneIcon } from "./Icons";
import { LogoMark } from "./Logo";
export default function CtaBand({ title = "Ready for a cleaner home or workplace?", body = "Get an instant estimate for your home in about a minute, or tell us about your business for a free quote." }: { title?: string; body?: string }) {
  return (
    <section className="bg-brand text-ivory">
      <div className="wrap grid items-center gap-8 py-16 sm:py-20 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <LogoMark light className="h-10 w-10" />
          <h2 className="mt-6 h-section text-ivory">{title}</h2>
          <p className="mt-4 max-w-xl text-lg font-light text-ivory/75">{body}</p>
        </div>
        <div className="flex flex-wrap gap-3 lg:justify-end">
          <a href="/book/" className="btn-primary">Book a home clean</a>
          <a href="/quote/" className="btn border border-ivory/40 text-ivory hover:bg-ivory/10">Commercial quote</a>
          <a href={`tel:${site.phoneHref}`} className="btn border border-ivory/40 text-ivory hover:bg-ivory/10"><PhoneIcon />Call</a>
        </div>
      </div>
    </section>
  );
}
