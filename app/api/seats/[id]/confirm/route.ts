import { NextResponse } from "next/server";
import { getSupabaseServer } from "@/lib/supabase";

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
    const { data, error } = await supabase.rpc("confirm_seat", {
      p_id: id,
      p_user_id: userId,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const row = Array.isArray(data) ? data[0] : null;
    if (row) {
      return NextResponse.json({
        seat: { id: row.id, status: "booked" },
      });
    }

    const { data: current } = await supabase
      .from("seats")
      .select("status, held_by, hold_expires_at")
      .eq("id", id)
      .maybeSingle();

    if (!current) {
      return NextResponse.json({ error: "Seat not found" }, { status: 404 });
    }

    const expired =
      current.status === "held" &&
      current.held_by === userId &&
      current.hold_expires_at &&
      new Date(current.hold_expires_at).getTime() <= Date.now();

    if (expired) {
      return NextResponse.json({ error: "Hold expired" }, { status: 410 });
    }

    return NextResponse.json(
      { error: "Seat is booked or held by another user" },
      { status: 403 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
