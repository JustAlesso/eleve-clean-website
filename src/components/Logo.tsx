import { site } from "@/config/site";

// The ÉLEVÉ mark: a fine rising line (to elevate) under a small spark, in a circle.
export function LogoMark({ light = false, className = "h-10 w-10" }: { light?: boolean; className?: string }) {
  const ring = light ? "#c6a46a" : "#1f3d34";
  const line = "#c6a46a";
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 ${className}`} aria-hidden>
      <circle cx="20" cy="20" r="19" fill={light ? "none" : "#1f3d34"} stroke={ring} strokeWidth="1.2" />
      <path d="M11 25.5l9-9 9 9" fill="none" stroke={line} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 8.6l.75 1.95 1.95.75-1.95.75-.75 1.95-.75-1.95-1.95-.75 1.95-.75z" fill={light ? "#faf7f1" : "#faf7f1"} />
      <path d="M14.5 29.5h11" stroke={line} strokeWidth="1" strokeLinecap="round" opacity=".7" />
    </svg>
  );
}

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <LogoMark light={light} />
      <span className="flex flex-col whitespace-nowrap leading-none">
        <span className={`font-display text-[1.6rem] font-semibold tracking-[0.16em] ${light ? "text-ivory" : "text-brand"}`}>{site.shortName}</span>
        <span className={`mt-1 text-[10px] font-medium tracking-[0.34em] ${light ? "text-gold" : "text-gold-dark"}`}>CLEAN &amp; CO.</span>
      </span>
    </span>
  );
}
