# Items App (Next.js + Supabase)

Minimal full-stack app using Next.js App Router, TypeScript, Tailwind CSS, and Supabase.

## Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Create the `items` table in Supabase:**
   Run the SQL in `supabase/schema.sql` in your Supabase SQL Editor (already applied to the `walnut-interview` project).

3. **Configure environment variables:**
   Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Supabase project values from **Project Settings > API**:
   - `SUPABASE_URL` — your Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` — your `service_role` key (server-side only; never expose to the client)

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).
