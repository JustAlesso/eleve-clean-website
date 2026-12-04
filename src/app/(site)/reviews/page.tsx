import type { Metadata } from "next";
import { testimonials } from "@/config/content";
import PageHero from "@/components/PageHero";
import Testimonials from "@/components/Testimonials";
import CtaBand from "@/components/CtaBand";
export const metadata: Metadata = { title: "Customer Reviews" };
export default function Reviews() {
  return (
    <>
      <PageHero eyebrow="Reviews" title="Customer reviews" intro="Only genuine reviews from real customers appear here." />
      <Testimonials items={testimonials} />
      <CtaBand />
    </>
  );
}
