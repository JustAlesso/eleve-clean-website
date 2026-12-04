import { site, whatsappLink } from "@/config/site";
import { PhoneIcon, ChatIcon, CalendarIcon } from "./Icons";
export default function MobileActionBar() {
  const item = "flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-bold";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-brand/15 bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden">
      <a href={`tel:${site.phoneHref}`} className={`${item} text-brand-dark`}><PhoneIcon />Call</a>
      <a href={whatsappLink()} className={`${item} text-[#178246]`} target="_blank" rel="noopener noreferrer"><ChatIcon />WhatsApp</a>
      <a href="/book/" className={`${item} bg-brand text-white`}><CalendarIcon />Book now</a>
    </div>
  );
}
