import { NextResponse } from "next/server";
import { getHoldSeconds, getSupabaseServer } from "@/lib/supabase";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json().catch(() => null);
    const userId = typeof body?.userId === "string" ? body.userId.trim() : "";

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const supabase = getSupabaseServer();
    const { data, error } = await supabase.rpc("hold_seat", {
      p_id: id,
      p_user_id: userId,
      p_hold_seconds: getHoldSeconds(),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const row = Array.isArray(data) ? data[0] : null;
    if (!row) {
      return NextResponse.json(
        { error: "Seat is already held or booked" },
        { status: 409 }
      );
    }

    return NextResponse.json({
      seat: {
        id: row.id,
        status: "held",
        heldBy: row.held_by,
        holdExpiresAt: row.hold_expires_at,
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
