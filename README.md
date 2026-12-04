# ÉLEVÉ Clean & Co. — website and booking system

Website for a residential and commercial cleaning company in Phoenixville / Chester County, PA.

## Phase 2: bookings, scheduling and admin
- Booking page shows **real open time slots** based on working hours, job length, buffer between jobs, number of crews, holidays and time off. No double booking: checked in the browser, again on the server, and enforced by the database itself (`no_double_booking` rule).
- Customers get a private link to view, reschedule or cancel (free up to 48 hours before; adjustable).
- Admin dashboard at `/admin` (works on iPhone): Today, Calendar, Bookings, Quotes (price lines, discounts, preview, convert to booking), Customers with history, Messages and callbacks, Hours & availability, Prices.
- Two modes: **demo** (no keys set: sample data kept in the browser, admin password `demo`) and **live** (Supabase keys set: real database and secure admin login).

### Going live with Supabase + Vercel
1. Supabase → SQL Editor → run `supabase/migrations/0001_bookings_admin.sql`.
2. Supabase → Authentication → Users → add your user (Auto Confirm). Then run:
   `insert into admins (user_id, email) select id, email from auth.users where email = 'you@example.com';`
3. Vercel → import this repo → Environment Variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (secret) → Deploy.

Tests: `npm test` (scheduling and pricing rules).

## Phase 1 (website)
- All pages: Home, Residential, Commercial, Pricing, About, Book, Quote, Reviews, FAQ, Contact
- Residential booking form with a live instant estimate (cleaning type, size, bedrooms, bathrooms, frequency, extras, date/time window, address, notes)
- Commercial quote request form (facility, address, type, sq ft, restrooms, frequency, requirements, contact, walkthrough date). No automatic price.
- Call, WhatsApp, Book Now and Free Quote buttons everywhere; sticky call/WhatsApp/book bar on phones
- Local SEO basics: page titles and descriptions, LocalBusiness and FAQ structured data, sitemap.xml, robots.txt

## What is NOT connected yet (honest list)
- Form submissions are **not sent anywhere** yet. In this phase they're kept in the visitor's browser and the confirmation screen says so.
- No emails, WhatsApp messages, payments, login or admin dashboard yet. Those are later phases.
- Business name, phone, email and all prices are **placeholders**.

## Where to change things
| What | File |
|---|---|
| Business name, phone, email, WhatsApp number, hours, service towns | `src/config/site.ts` |
| Prices, extras, discounts (sample values) | `src/config/pricing.ts` (moves to the admin dashboard later) |
| FAQ answers, service descriptions, reviews | `src/config/content.ts` |

## Run it on a computer
1. Install Node.js 20 or newer from nodejs.org
2. In this folder run `npm install` then `npm run dev`
3. Open http://localhost:3000

`npm run build` makes the production version. `npm run preview:build` makes the portable copy used for the shareable preview link.

## Technology (plain English)
- **Next.js (React)**: builds fast pages that Google can read well, which matters for local search.
- **Tailwind CSS**: the styling system; keeps the design consistent on phones and computers.
- Planned next: **Supabase** (database + secure admin login, free tier), **Resend** (emails, free tier), **Stripe** (payments; card details never touch this site), **WhatsApp Cloud API**, hosting on **Vercel** (free tier to start).
