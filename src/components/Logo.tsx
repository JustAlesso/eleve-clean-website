import { site } from "@/config/site";
export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <svg viewBox="0 0 40 40" className="h-9 w-9" aria-hidden>
        <rect width="40" height="40" rx="11" fill={light ? "#f5d547" : "#0d5c46"} />
        <path d="M9 24c4-1 7-4 9-9 1 5 4 8 9 9-5 1-8 4-9 9-1-5-4-8-9-9z" fill={light ? "#0d5c46" : "#f5d547"} />
        <circle cx="29" cy="11" r="3" fill={light ? "#0d5c46" : "#fff"} />
      </svg>
      <span className={`font-display text-lg font-extrabold leading-none ${light ? "text-white" : "text-ink"}`}>{site.shortName}</span>
    </span>
  );
}
