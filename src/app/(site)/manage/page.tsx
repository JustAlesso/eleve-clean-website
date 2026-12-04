import type { Metadata } from "next";
import ManageBooking from "@/components/ManageBooking";
export const metadata: Metadata = { title: "Your Booking", robots: { index: false } };
export default function Manage() {
  return (
    <section className="bg-brand-light/60">
      <div className="wrap max-w-3xl py-10 sm:py-14">
        <h1 className="font-display text-4xl font-extrabold">Your booking</h1>
        <div className="mt-6"><ManageBooking /></div>
      </div>
    </section>
  );
}
