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
    <div className="relative min-h-screen overflow-x-hidden bg-neutral-950 text-zinc-100">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,_rgba(120,140,165,0.22),_transparent_70%)]" />

      <header className="relative mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
        <div className="flex items-center gap-3">
          <span className="rounded-full border border-lime-400/50 bg-lime-400/10 px-3 py-1 text-xs font-bold tracking-wider text-lime-300">
            CINEVERSE
          </span>
          <span className="hidden text-xs text-zinc-400 sm:inline">
            Live Seat Selection
          </span>
        </div>

        <label className="flex items-center gap-2 rounded-full bg-zinc-100 px-3.5 py-1.5 text-zinc-900 shadow-sm">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
            User
          </span>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="user-1"
            className="w-24 bg-transparent text-xs font-semibold text-zinc-900 focus:outline-none"
          />
        </label>
      </header>

      <section className="relative mx-auto mb-8 flex max-w-4xl items-center justify-between gap-4 px-4 pt-2">
        <div className="flex items-center gap-4">
          <div className="hidden h-24 w-16 shrink-0 flex-col justify-between rounded-md border border-white/15 bg-gradient-to-br from-slate-600 via-slate-800 to-neutral-900 p-2 shadow-lg sm:flex">
            <span className="text-[8px] font-semibold uppercase tracking-widest text-zinc-300">
              IMAX
            </span>
            <span className="text-[10px] font-bold leading-tight text-white">
              A MAN CALLED OTTO
            </span>
          </div>

          <div>
            <div className="mb-1.5 flex items-center gap-2">
              <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-200">
                ON SALE
              </span>
              <span className="text-xs text-zinc-400">2h 6m • Drama</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
              A Man Called Otto
            </h1>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {["4DX", "SCREENX", "IMAX"].map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-white/15 bg-white/5 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
          <span className="text-amber-400">★</span>
          <span>7.2</span>
        </div>
      </section>

      <main className="relative mx-auto flex max-w-2xl flex-col items-center px-4 pb-36">
        <div className="mb-10 flex w-full max-w-lg flex-col items-center">
          <div className="h-5 w-full rounded-t-[100%] border-t-2 border-zinc-300/70 bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
          <span className="-mt-1 text-[10px] font-medium tracking-[0.45em] text-zinc-400">
            SCREEN THIS WAY
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {ROWS.map((row) => (
            <div key={row} className="flex items-center gap-2 sm:gap-2.5">
              <span className="w-5 text-center text-xs font-medium text-zinc-500">
                {row}
              </span>

              <div className="flex items-center gap-2 sm:gap-2.5">
                {COLS.map((col) => {
                  const id = `${row}${col}`;
                  const seat = seats.find((s) => s.id === id);
                  const isExpired =
                    seat?.status === "held" &&
                    seat.holdExpiresAt &&
                    new Date(seat.holdExpiresAt).getTime() <= now;
                  const status = isExpired
                    ? "available"
                    : (seat?.status ?? "available");
                  const isMine =
                    status === "held" && seat?.heldBy === trimmedUser;
                  const aisleGap = col === 2 || col === 3 ? "mr-4 sm:mr-6" : "";

                  let style =
                    "bg-zinc-800/90 text-zinc-200 border-zinc-600/70 hover:border-zinc-300 hover:bg-zinc-700";
                  if (status === "held") {
                    style =
                      "bg-amber-500/25 text-amber-200 border-amber-400/70";
                  } else if (status === "booked") {
                    style =
                      "bg-red-950/90 text-red-400/60 border-red-900/70 cursor-not-allowed";
                  }

                  const ring = isMine
                    ? "ring-2 ring-amber-400 ring-offset-2 ring-offset-neutral-950"
                    : "";

                  return (
                    <button
                      key={id}
                      type="button"
                      disabled={status === "booked" || busyId === id}
                      onClick={() => handleHold(id)}
                      className={`group relative flex h-11 w-11 flex-col items-center justify-center rounded-lg border text-xs font-semibold shadow-sm transition-all duration-200 sm:h-12 sm:w-12 ${style} ${ring} ${aisleGap}`}
                    >
                      <span>{id}</span>
                      <span className="mt-0.5 h-0.5 w-5 rounded-full bg-current opacity-30" />
                    </button>
                  );
                })}
              </div>

              <span className="w-5 text-center text-xs font-medium text-zinc-500">
                {row}
              </span>
            </div>
          ))}
        </div>

        <div className="mt-9 flex flex-wrap justify-center gap-5 text-xs text-zinc-400">
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-zinc-600/70 bg-zinc-800/90" />
            Available
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-amber-400/70 bg-amber-500/25" />
            Held
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded border border-red-900/70 bg-red-950/90" />
            Booked
          </span>
          <span className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded bg-amber-500/25 ring-2 ring-amber-400" />
            Your hold
          </span>
        </div>

        <p className="mt-4 min-h-5 text-center text-xs text-red-400">
          {error ?? ""}
        </p>
      </main>

      <div
        className={`fixed inset-x-0 bottom-0 border-t border-zinc-800 bg-neutral-900/95 px-4 py-4 backdrop-blur transition-all duration-200 ${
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
            className="w-full rounded-xl bg-lime-400 py-3 text-sm font-bold text-neutral-950 transition-colors hover:bg-lime-300 disabled:opacity-50"
          >
            {busyId === myHold?.id ? "Confirming..." : "Confirm Booking"}
          </button>
        </div>
      </div>
    </div>
  );
}
