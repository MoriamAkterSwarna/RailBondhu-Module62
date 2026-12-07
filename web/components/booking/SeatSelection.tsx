"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Minus, Plus, TrainFront } from "lucide-react";
import { toast } from "sonner";
import { BookingHeader } from "./BookingHeader";
import { BookingSteps } from "./BookingSteps";
import {
  fetchSeatMap,
  formatDate,
  journeyDuration,
  saveDraft,
} from "@/lib/booking";
import type { Passenger, SeatMapResult } from "@/types/booking";
import type { SeatClassCode } from "@/types/train";

const SERVICE_CHARGE = 20;

export function SeatSelection({
  initialMap,
  passengerCount,
}: {
  initialMap: SeatMapResult;
  passengerCount: number;
}) {
  const router = useRouter();
  const [map, setMap] = useState(initialMap);
  const [count, setCount] = useState(passengerCount);
  const [selected, setSelected] = useState<number[]>([]);
  const [coach, setCoach] = useState(initialMap.seats[0]?.coach ?? "");
  const [loading, setLoading] = useState(false);

  const coaches = useMemo(
    () => Array.from(new Set(map.seats.map((seat) => seat.coach))),
    [map],
  );
  const activeCoach = coaches.includes(coach) ? coach : (coaches[0] ?? "");
  const coachSeats = map.seats.filter((seat) => seat.coach === activeCoach);
  const activeClass = map.classes.find((item) => item.code === map.classCode);
  const fare = activeClass?.fare ?? 0;
  const total = (fare + SERVICE_CHARGE) * selected.length;

  async function changeClass(code: SeatClassCode) {
    if (code === map.classCode) return;
    setLoading(true);
    try {
      const next = await fetchSeatMap(map.train.id, map.date, code);
      setMap(next);
      setCoach(next.seats[0]?.coach ?? "");
      setSelected([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load seats");
    } finally {
      setLoading(false);
    }
  }

  function toggleSeat(number: number, booked: boolean) {
    if (booked) return;
    setSelected((current) => {
      if (current.includes(number)) {
        return current.filter((seat) => seat !== number);
      }
      return current.length < count ? [...current, number] : current;
    });
  }

  function proceed() {
    if (selected.length === 0) return;
    const chosenCoach =
      map.seats.find((seat) => seat.number === selected[0])?.coach ??
      activeCoach;
    const passengers: Passenger[] = Array.from({ length: count }, () => ({
      name: "",
      age: 0,
      gender: "Male",
      berthPreference: "No preference",
    }));
    saveDraft({
      trainId: map.train.id,
      trainName: map.train.name,
      trainNumber: map.train.number,
      from: map.train.from,
      to: map.train.to,
      date: map.date,
      departureTime: map.train.departureTime,
      arrivalTime: map.train.arrivalTime,
      classCode: map.classCode,
      className: map.className,
      fare,
      coach: chosenCoach,
      seats: [...selected].sort((a, b) => a - b),
      passengers,
      contact: { phone: "", email: "" },
    });
    router.push("/booking/passengers");
  }

  return (
    <div className="min-h-full bg-background">
      <BookingHeader />
      <BookingSteps current={1} />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <Link
          href="/search"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Back to results
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {map.train.name}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Train #{map.train.number} · {formatDate(map.date)} ·{" "}
              {journeyDuration(map.train.departureTime, map.train.arrivalTime)}{" "}
              Direct
            </p>
          </div>
          <p className="text-sm text-muted-foreground">
            {map.train.from.city} → {map.train.to.city}
          </p>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-6">
            <section className="rounded-xl border border-border bg-card p-5">
              <h2 className="text-sm font-semibold">Choose a class</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-4">
                {map.classes.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    disabled={loading}
                    onClick={() => changeClass(item.code)}
                    className={`rounded-lg border px-3 py-2.5 text-left transition-colors disabled:opacity-50 ${
                      item.code === map.classCode
                        ? "border-[#15653D] bg-[#E9F6EE]/60"
                        : "border-border hover:border-[#15653D]/50"
                    }`}
                  >
                    <span className="block text-xs font-medium">{item.label}</span>
                    <span className="mt-1 block text-sm font-semibold">
                      ৳{item.fare}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {item.available > 0 ? `${item.available} left` : "Sold out"}
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-sm font-semibold">Choose a coach</h2>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Direction of travel: front of train →
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {coaches.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setCoach(item)}
                      className={`h-9 rounded-lg border px-3 text-xs font-medium transition-colors ${
                        item === activeCoach
                          ? "border-[#15653D] bg-[#E9F6EE] text-[#15653D]"
                          : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 overflow-x-auto rounded-xl border border-border bg-background p-5">
                <div className="flex min-w-[520px] gap-8">
                  <div className="flex w-6 flex-col justify-between py-1 text-[10px] text-muted-foreground">
                    <span>Front</span>
                    <span>Rear</span>
                  </div>
                  <div className="grid flex-1 grid-cols-8 gap-2">
                    {coachSeats.map((seat) => {
                      const chosen = selected.includes(seat.number);
                      return (
                        <button
                          key={seat.number}
                          type="button"
                          disabled={seat.booked}
                          title={`${seat.berth}${seat.booked ? " · booked" : ""}`}
                          onClick={() => toggleSeat(seat.number, seat.booked)}
                          className={`flex h-9 items-center justify-center rounded-md border text-xs font-medium transition-colors ${
                            seat.booked
                              ? "cursor-not-allowed border-border bg-muted text-muted-foreground/50"
                              : chosen
                                ? "border-[#15653D] bg-[#15653D] text-white"
                                : "border-border bg-card text-foreground hover:border-[#15653D]"
                          }`}
                        >
                          {seat.number}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded border border-border bg-card" /> Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded bg-[#15653D]" /> Your seat
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-3 rounded bg-muted" /> Booked
                </span>
                <span className="flex items-center gap-1.5">
                  <TrainFront className="size-3.5" aria-hidden /> Window · Side · Middle
                </span>
              </div>
            </section>
          </div>

          <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
            <div>
              <p className="text-xs text-muted-foreground">Your booking</p>
              <p className="mt-1 text-sm font-semibold">
                {map.train.number} · {formatDate(map.date)}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-4">
              <div>
                <p className="text-sm font-medium">Passengers</p>
                <p className="text-xs text-muted-foreground">Up to 4 per booking</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Remove passenger"
                  onClick={() => {
                    const next = Math.max(1, count - 1);
                    setCount(next);
                    setSelected((current) => current.slice(0, next));
                  }}
                  className="flex size-7 items-center justify-center rounded-md border border-border"
                >
                  <Minus className="size-3.5" aria-hidden />
                </button>
                <span className="w-4 text-center text-sm font-semibold">{count}</span>
                <button
                  type="button"
                  aria-label="Add passenger"
                  onClick={() => setCount((current) => Math.min(4, current + 1))}
                  className="flex size-7 items-center justify-center rounded-md border border-border"
                >
                  <Plus className="size-3.5" aria-hidden />
                </button>
              </div>
            </div>
            <div className="space-y-2 border-t border-border pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium">{map.className}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Seats</span>
                <span className="font-medium">
                  {selected.length > 0 ? selected.join(", ") : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Fare × {selected.length}</span>
                <span>৳{fare * selected.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Service charge × {selected.length}</span>
                <span>৳{SERVICE_CHARGE * selected.length}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 font-semibold">
                <span>Total</span>
                <span>৳{total}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={proceed}
              disabled={selected.length !== count}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#15653D] text-sm font-semibold text-white hover:bg-[#15653D]/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue to passengers
            </button>
            <p className="text-center text-[11px] text-muted-foreground">
              Select {count} seat{count > 1 ? "s" : ""} to continue
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
