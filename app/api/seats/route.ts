import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const supabase = getSupabaseServer();
    const { data, error } = await supabase
      .from("seats")
      .select("id, status, held_by, hold_expires_at")
      .order("id");

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const now = Date.now();
    const seats = (data ?? []).map((row) => {
      const isHeld =
        row.status === "held" &&
        row.hold_expires_at &&
        new Date(row.hold_expires_at).getTime() > now;

      if (isHeld) {
        return {
          id: row.id,
          status: "held" as const,
          heldBy: row.held_by,
          holdExpiresAt: row.hold_expires_at,
        };
      }

      return {
        id: row.id,
        status:
          row.status === "booked" ? ("booked" as const) : ("available" as const),
      };
    });

    return NextResponse.json({ seats });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
