import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";
export const metadata: Metadata = { title: "Book a Home Cleaning", description: "Get an instant house cleaning estimate and request a booking in Phoenixville and Chester County, PA." };
export default function Book() {
  return (
    <section className="bg-ivory-deep/60">
      <div className="wrap py-10 sm:py-14">
        <p className="eyebrow">Home cleaning</p><h1 className="mt-4 font-display text-[2.6rem] font-semibold text-brand sm:text-6xl">Book a home cleaning</h1>
        <p className="mt-4 max-w-2xl text-lg font-light text-muted">Your estimate updates as you go. Send the request and we'll confirm your time and final price.</p>
        <p className="mt-2 text-[15px]">Booking for a business? <a href="/quote/" className="text-brand underline underline-offset-4">Request a commercial quote</a>.</p>
        <div className="mt-8"><BookingForm /></div>
      </div>
    </section>
  );
}
