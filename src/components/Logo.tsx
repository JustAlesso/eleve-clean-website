import { site } from "@/config/site";
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <svg viewBox="0 0 40 40" className="h-9 w-9 shrink-0" aria-hidden>
        <rect width="40" height="40" rx="11" fill={light ? "#f5d547" : "#0d5c46"} />
        {/* rising chevron: "elevating" */}
        <path d="M10 26l10-10 10 10" fill="none" stroke={light ? "#0d5c46" : "#f5d547"} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M27 9l1 2.4 2.4 1-2.4 1-1 2.4-1-2.4-2.4-1 2.4-1z" fill={light ? "#0d5c46" : "#fff"} />
      </svg>
      <span className="flex flex-col leading-none">
        <span className={`font-display text-xl font-black tracking-[0.04em] ${light ? "text-white" : "text-ink"}`}>{site.shortName}</span>
        <span className={`mt-0.5 text-[11px] font-semibold tracking-[0.12em] ${light ? "text-white/75" : "text-brand"}`}>CLEAN &amp; CO.</span>
      </span>
    </span>
  );
}
