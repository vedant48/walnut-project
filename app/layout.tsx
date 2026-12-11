import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Live Seat Booking",
  description: "BookMyShow-style live seat booking with Next.js and Supabase",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        {children}
      </body>
    </html>
  );
}
