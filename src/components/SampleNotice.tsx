import { defaultPricing } from "@/config/pricing";
export default function SampleNotice({ className = "", sample = defaultPricing.isSample }: { className?: string; sample?: boolean }) {
  if (!sample) return null;
  return (
    <p className={`rounded-lg bg-citrus/40 px-3 py-2 text-[13px] font-medium text-ink ${className}`}>
      Sample prices for testing. Real prices will be set by the owner before launch.
    </p>
  );
}
