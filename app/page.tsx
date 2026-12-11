"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Seat = {
  id: string;
  status: "available" | "held" | "booked";
  heldBy?: string;
  holdExpiresAt?: string;
};

const ROWS = ["A", "B", "C", "D"];
const COLS = [1, 2, 3, 4, 5];

export default function SeatBookingPage() {
  const [seats, setSeats] = useState<Seat[]>([]);
  const [userId, setUserId] = useState("user-1");
  const [now, setNow] = useState(() => Date.now());
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const loadSeats = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;

    try {
      const res = await fetch("/api/seats", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load seats");
      setSeats(data.seats ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load seats");
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  const loadSeatsRef = useRef(loadSeats);
  loadSeatsRef.current = loadSeats;

  useEffect(() => {
    loadSeatsRef.current();
    const id = setInterval(() => {
      loadSeatsRef.current();
    }, 2000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(tick);
  }, []);

  const trimmedUser = userId.trim();

  const myHold = seats.find(
    (s) =>
      s.status === "held" &&
      s.heldBy === trimmedUser &&
      s.holdExpiresAt &&
      new Date(s.holdExpiresAt).getTime() > now
  );

  const secondsLeft = myHold?.holdExpiresAt
    ? Math.max(0, Math.ceil((new Date(myHold.holdExpiresAt).getTime() - now) / 1000))
    : 0;

  async function handleHold(seatId: string) {
    if (!trimmedUser) {
      setError("Enter a userId first");
      return;
    }

    setBusyId(seatId);
    setError(null);

    try {
      const res = await fetch(`/api/seats/${seatId}/hold`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: trimmedUser }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not hold seat");
      await loadSeats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not hold seat");
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirm(seatId: string) {
    if (!trimmedUser) return;

    setBusyId(seatId);
    setError(null);

    try {
      const res = await fetch(`/api/seats/${seatId}/confirm`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: trimmedUser }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not confirm seat");
      await loadSeats();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not confirm seat");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center px-4 pt-8 pb-36">
      <div className="mb-8 flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5">
        <span className="text-xs font-medium text-zinc-400">User</span>
        <input
          type="text"
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="user-1"
          className="w-28 bg-transparent text-sm font-medium text-zinc-100 focus:outline-none"
        />
      </div>

      <div className="mb-10 flex w-full max-w-xs flex-col items-center">
        <div className="h-3 w-full rounded-t-[100%] border-t-2 border-zinc-400/70 bg-gradient-to-b from-zinc-400/20 to-transparent" />
        <span className="mt-1 text-[10px] tracking-[0.25em] text-zinc-400">
          SCREEN THIS WAY
        </span>
      </div>

      <div className="flex flex-col gap-3">
        {ROWS.map((row) => (
          <div key={row} className="flex items-center gap-2">
            {COLS.map((col) => {
              const id = `${row}${col}`;
              const seat = seats.find((s) => s.id === id);
              const isExpired =
                seat?.status === "held" &&
                seat.holdExpiresAt &&
                new Date(seat.holdExpiresAt).getTime() <= now;
              const status = isExpired ? "available" : (seat?.status ?? "available");
              const isMine = status === "held" && seat?.heldBy === trimmedUser;
              const aisleGap = col === 2 || col === 3 ? "mr-4" : "";

              let style =
                "bg-zinc-800 text-zinc-200 border-zinc-700 hover:bg-zinc-700";
              if (status === "held") {
                style = "bg-amber-500/20 text-amber-300 border-amber-500/50";
              } else if (status === "booked") {
                style =
                  "bg-red-950 text-red-400/70 border-red-900/60 cursor-not-allowed";
              }

              const ring = isMine
                ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-zinc-950"
                : "";

              return (
                <button
                  key={id}
                  type="button"
                  disabled={status === "booked" || busyId === id}
                  onClick={() => handleHold(id)}
                  className={`h-12 w-12 rounded-lg border text-xs font-semibold transition-all duration-200 ${style} ${ring} ${aisleGap}`}
                >
                  {id}
                </button>
              );
            })}
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap justify-center gap-4 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-zinc-800 border border-zinc-700" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-500/30 border border-amber-500/60" />
          Held
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-red-950 border border-red-900/60" />
          Booked
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-amber-500/30 ring-2 ring-amber-400" />
          Your hold
        </span>
      </div>

      <p className="mt-4 min-h-5 text-center text-xs text-red-400">
        {error ?? ""}
      </p>

      <div
        className={`fixed inset-x-0 bottom-0 border-t border-zinc-800 bg-zinc-900/95 px-4 py-4 backdrop-blur transition-all duration-200 ${
          myHold
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-full opacity-0"
        }`}
      >
        <div className="mx-auto flex max-w-md flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-zinc-100">
              Seat {myHold?.id ?? ""}
            </span>
            <span className="tabular-nums rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
              {secondsLeft}s left
            </span>
          </div>
          <button
            type="button"
            disabled={!myHold || busyId === myHold.id}
            onClick={() => myHold && handleConfirm(myHold.id)}
            className="w-full rounded-xl bg-rose-600 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-500 disabled:opacity-50"
          >
            {busyId === myHold?.id ? "Confirming..." : "Confirm Booking"}
          </button>
        </div>
      </div>
    </main>
  );
}
