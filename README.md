# Live Seat Booking (Next.js + Supabase)

Minimal BookMyShow-style live seat-booking app built with Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create and seed the `seats` table + RPCs in Supabase:**
   Run `supabase/schema.sql` in your Supabase SQL Editor (already applied to `walnut-interview`).

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your values:
   - `SUPABASE_URL` — Supabase Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — Supabase `service_role` key (server-side only)
   - `HOLD_SECONDS` — Hold duration in seconds (default `60`)

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in two tabs to test concurrent holds and live polling.
