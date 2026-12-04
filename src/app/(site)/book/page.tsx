import type { Metadata } from "next";
import BookingForm from "@/components/BookingForm";
export const metadata: Metadata = { title: "Book a Home Cleaning", description: "Get an instant house cleaning estimate and request a booking in Phoenixville and Chester County, PA." };
export default function Book() {
  return (
    <section className="bg-brand-light/60">
      <div className="wrap py-10 sm:py-14">
        <h1 className="font-display text-4xl font-extrabold sm:text-5xl">Book a home cleaning</h1>
        <p className="mt-3 max-w-2xl text-lg text-muted">Your estimate updates as you go. Send the request and we'll confirm your time and final price.</p>
        <p className="mt-2 text-[15px]">Booking for a business? <a href="/quote/" className="font-semibold text-brand-dark underline">Request a commercial quote</a>.</p>
        <div className="mt-8"><BookingForm /></div>
      </div>
    </section>
  );
}
