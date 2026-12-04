import { site, whatsappLink } from "@/config/site";
import { CheckIcon } from "./Icons";
export default function Done({ title, reference, mode, children }: { title: string; reference: string; mode: "preview" | "live"; children?: React.ReactNode }) {
  return (
    <div className="card mx-auto max-w-xl text-center" role="status">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white"><CheckIcon className="h-7 w-7" /></div>
      <h2 className="mt-4 font-display text-2xl font-extrabold">{title}</h2>
      <p className="mt-2 text-muted">Reference <strong className="text-ink">{reference}</strong></p>
      {mode === "preview" ? (
        <p className="mt-4 rounded-lg bg-citrus/40 px-4 py-3 text-sm text-ink">
          Preview mode: this request was <strong>not sent</strong> to anyone. It was saved in this browser only so the flow can be tested. Sending and email confirmations are switched on in a later step.
        </p>
      ) : (
        <p className="mt-4 text-muted">We've received your request and emailed you a copy. We'll be in touch within one business day.</p>
      )}
      {children}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <a href="/" className="btn border-2 border-brand text-brand-dark">Back to home</a>
        <a href={whatsappLink(`Hi, my reference is ${reference}`)} target="_blank" rel="noopener noreferrer" className="btn-wa">WhatsApp us</a>
      </div>
      <p className="mt-4 text-sm text-muted">Questions? Call {site.phoneDisplay}</p>
    </div>
  );
}
