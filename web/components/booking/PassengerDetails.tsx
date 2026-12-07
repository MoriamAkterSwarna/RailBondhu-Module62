"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { UserRound } from "lucide-react";
import { BookingHeader } from "./BookingHeader";
import { BookingSteps } from "./BookingSteps";
import {
  formatDate,
  getDraftServerSnapshot,
  getDraftSnapshot,
  parseDraft,
  saveDraft,
  subscribeDraft,
} from "@/lib/booking";
import type { BookingDraft, Gender, Passenger } from "@/types/booking";

const SERVICE_CHARGE = 20;
const inputClassName =
  "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20";

export function PassengerDetails() {
  const router = useRouter();
  const raw = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getDraftServerSnapshot,
  );
  const storedDraft = useMemo(() => parseDraft(raw), [raw]);
  const [edits, setEdits] = useState<BookingDraft | null>(null);
  const draft = edits ?? storedDraft;

  const total = useMemo(
    () => (draft ? (draft.fare + SERVICE_CHARGE) * draft.seats.length : 0),
    [draft],
  );

  const valid =
    draft !== null &&
    draft.passengers.every(
      (passenger) =>
        passenger.name.trim().length > 0 &&
        passenger.age > 0 &&
        passenger.age <= 120,
    ) &&
    draft.contact.phone.trim().length > 0 &&
    draft.contact.email.includes("@");

  if (!draft) {
    return (
      <div className="min-h-full bg-background">
        <BookingHeader />
        <main className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-xl font-semibold">No trip selected yet</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Search for a train and choose your seats first.
          </p>
          <Link
            href="/search"
            className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white"
          >
            Search trains
          </Link>
        </main>
      </div>
    );
  }

  function updatePassenger(index: number, changes: Partial<Passenger>) {
    const base = edits ?? draft;
    if (!base) return;
    setEdits({
      ...base,
      passengers: base.passengers.map((passenger, i) =>
        i === index ? { ...passenger, ...changes } : passenger,
      ),
    });
  }

  function proceed() {
    if (!valid || !draft) return;
    saveDraft(draft);
    router.push("/booking/payment");
  }

  return (
    <div className="min-h-full bg-background">
      <BookingHeader />
      <BookingSteps current={2} />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <Link
          href="/booking/seats"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Back to seats
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Who&apos;s travelling?
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Enter names exactly as they appear on each passenger&apos;s government ID.
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3">
              <div>
                <p className="text-sm font-medium">Booking as a guest</p>
                <p className="text-xs text-muted-foreground">
                  Log in to save tickets to your account and find them later.
                </p>
              </div>
              <Link
                href="/login"
                className="h-9 rounded-lg border border-border bg-background px-4 text-sm font-medium hover:bg-muted"
              >
                Log in
              </Link>
            </div>

            {draft.passengers.map((passenger, index) => (
              <section
                key={index}
                className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-[#E9F6EE] text-[#15653D]">
                    <UserRound className="size-4" aria-hidden />
                  </span>
                  <h2 className="font-semibold">Passenger {index + 1}</h2>
                  <span className="ml-auto text-xs text-muted-foreground">
                    Seat {draft.seats[index]} · {draft.coach}
                  </span>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5 text-sm font-medium">
                    Full name as on ID
                    <input
                      value={passenger.name}
                      onChange={(event) =>
                        updatePassenger(index, { name: event.target.value })
                      }
                      placeholder="e.g. Nurul Islam"
                      className={inputClassName}
                    />
                  </label>
                  <label className="space-y-1.5 text-sm font-medium">
                    Age
                    <input
                      type="number"
                      min="1"
                      max="120"
                      value={passenger.age || ""}
                      onChange={(event) =>
                        updatePassenger(index, { age: Number(event.target.value) })
                      }
                      placeholder="29"
                      className={inputClassName}
                    />
                  </label>
                </div>

                <div>
                  <p className="text-sm font-medium">Gender</p>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(["Female", "Male", "Other"] as Gender[]).map((gender) => (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => updatePassenger(index, { gender })}
                        className={`h-10 rounded-lg border text-sm transition-colors ${
                          passenger.gender === gender
                            ? "border-[#15653D] bg-[#E9F6EE] font-medium text-[#15653D]"
                            : "border-border bg-background text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {gender}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block space-y-1.5 text-sm font-medium">
                  Berth or seat preference
                  <select
                    value={passenger.berthPreference}
                    onChange={(event) =>
                      updatePassenger(index, {
                        berthPreference: event.target.value,
                      })
                    }
                    className={inputClassName}
                  >
                    <option>No preference</option>
                    <option>Window</option>
                    <option>Side lower</option>
                    <option>Side upper</option>
                    <option>Middle</option>
                  </select>
                </label>
                <p className="text-[11px] text-muted-foreground">
                  Seat preferences are requests and cannot be guaranteed.
                </p>
              </section>
            ))}

            <section className="space-y-4 rounded-xl border border-border bg-card p-5 sm:p-6">
              <h2 className="font-semibold">Contact for the ticket</h2>
              <p className="text-xs text-muted-foreground">
                We send your PNR by SMS and email. Nothing else is shared.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">
                  Mobile number (+880)
                  <input
                    type="tel"
                    value={draft.contact.phone}
                    onChange={(event) =>
                      setEdits({
                        ...draft,
                        contact: { ...draft.contact, phone: event.target.value },
                      })
                    }
                    placeholder="01712345678"
                    className={inputClassName}
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Email address
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(event) =>
                      setEdits({
                        ...draft,
                        contact: { ...draft.contact, email: event.target.value },
                      })
                    }
                    placeholder="nurul@example.com"
                    className={inputClassName}
                  />
                </label>
              </div>
            </section>
          </div>

          <aside className="h-fit space-y-3 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
            <p className="text-xs text-muted-foreground">Your trip</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Train</span>
                <span className="text-right font-medium">
                  {draft.trainName} #{draft.trainNumber}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Date</span>
                <span className="font-medium">{formatDate(draft.date)}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Route</span>
                <span className="text-right font-medium">
                  {draft.from.code} → {draft.to.code}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Class</span>
                <span className="font-medium">{draft.className}</span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-muted-foreground">Seats</span>
                <span className="font-medium">
                  {draft.coach} · {draft.seats.join(", ")}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t border-border pt-2">
                <span className="text-muted-foreground">Total fare</span>
                <span className="font-semibold">৳{total}</span>
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Service charge is added after you review the ticket.
            </p>
          </aside>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={proceed}
            disabled={!valid}
            className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#15653D] px-6 text-sm font-semibold text-white hover:bg-[#15653D]/90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Continue to payment
          </button>
        </div>
      </main>
    </div>
  );
}
