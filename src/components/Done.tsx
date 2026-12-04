import { site, whatsappLink } from "@/config/site";
import { LIVE } from "@/lib/mode";
import { CheckIcon } from "./Icons";
export default function Done({ title, reference, manage, children }: { title: string; reference: string; manage?: { ref: string; token: string }; children?: React.ReactNode }) {
  return (
    <div className="card mx-auto max-w-xl text-center" role="status">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-white"><CheckIcon className="h-7 w-7" /></div>
      <h2 className="mt-4 font-display text-2xl font-extrabold">{title}</h2>
      <p className="mt-2 text-muted">Reference <strong className="text-ink">{reference}</strong></p>
      {children}
      {!LIVE && (
        <p className="mt-4 rounded-lg bg-citrus/40 px-4 py-3 text-sm text-ink">
          Demo mode: this was saved in this browser only and was <strong>not sent</strong> to the business. You can see it in the <a className="font-semibold underline" href="/admin/">demo admin dashboard</a>. No emails are sent yet.
        </p>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        {manage && <a href={`/manage/?ref=${encodeURIComponent(manage.ref)}&token=${encodeURIComponent(manage.token)}`} className="btn border-2 border-brand text-brand-dark">View or change booking</a>}
        <a href="/" className="btn border-2 border-brand text-brand-dark">Back to home</a>
        <a href={whatsappLink(`Hi, my reference is ${reference}`)} target="_blank" rel="noopener noreferrer" className="btn-wa">WhatsApp us</a>
      </div>
      <p className="mt-4 text-sm text-muted">Questions? Call {site.phoneDisplay}</p>
    </div>
  );
}
