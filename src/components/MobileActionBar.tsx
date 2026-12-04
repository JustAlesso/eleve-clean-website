import { site, smsLink } from "@/config/site";
import { PhoneIcon, ChatIcon, CalendarIcon } from "./Icons";
export default function MobileActionBar() {
  const item = "flex flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium tracking-wide";
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-brand/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(20,41,31,0.08)] backdrop-blur md:hidden">
      <a href={`tel:${site.phoneHref}`} className={`${item} text-brand`}><PhoneIcon />Call</a>
      <a href={smsLink()} className={`${item} text-brand`}><ChatIcon />Text us</a>
      <a href="/book/" className={`${item} bg-brand text-ivory`}><CalendarIcon />Book now</a>
    </div>
  );
}
