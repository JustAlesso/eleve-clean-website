import type { Metadata } from "next";
import PricingContent from "@/components/PricingContent";

export const metadata: Metadata = { title: "Pricing & Packages", description: "House cleaning prices and packages in Phoenixville, PA. Instant estimates for homes, free quotes for businesses." };

export default function Pricing() {
  return <PricingContent />;
}
