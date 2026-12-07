"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LoaderCircle, Lock } from "lucide-react";
import { toast } from "sonner";
import { BookingHeader } from "./BookingHeader";
import { BookingSteps } from "./BookingSteps";
import {
  createBooking,
  formatDate,
  getDraftServerSnapshot,
  getDraftSnapshot,
  initiateBookingPayment,
  parseDraft,
  subscribeDraft,
} from "@/lib/booking";
import bkashLogo from "@/app/assets/bKash_logo.png";
import nagadLogo from "@/app/assets/Nagad_logo.png";
import Image from "next/image";

const SERVICE_CHARGE = 20;

const METHODS = [
  { id: "bkash", label: "bKash", hint: "Pay from your bKash wallet" },
  { id: "nagad", label: "Nagad", hint: "Pay from your Nagad wallet" },
  { id: "card", label: "Card", hint: "Credit or debit card" },
  { id: "bank", label: "Net banking", hint: "Most Bangladeshi banks" },
] as const;

export function ReviewPayment() {
  const raw = useSyncExternalStore(
    subscribeDraft,
    getDraftSnapshot,
    getDraftServerSnapshot,
  );
  const draft = useMemo(() => parseDraft(raw), [raw]);
  const [method, setMethod] = useState<string>("bkash");
  const [agreed, setAgreed] = useState(false);
  const [paying, setPaying] = useState(false);

  if (!draft) {
    return (
      <div className="min-h-full bg-background">
        <BookingHeader />
        <main className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-xl font-semibold">Nothing to pay for yet</h1>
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

  const total = (draft.fare + SERVICE_CHARGE) * draft.seats.length;

  async function pay() {
    if (!draft || !agreed || paying) return;
    setPaying(true);
    try {
      const booking = await createBooking(draft);
      const session = await initiateBookingPayment(booking.pnr);
      if (!session?.url) {
        throw new Error("Could not start the secure payment session");
      }
      window.location.replace(session.url);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Could not start payment",
      );
      setPaying(false);
    }
  }

  return (
    <div className="min-h-full bg-background">
      <BookingHeader />
      <BookingSteps current={3} />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6">
        <Link
          href="/booking/passengers"
          className="text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          ← Back to passengers
        </Link>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">
          Review and pay
        </h1>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0 space-y-5">
            <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">Trip</h2>
                <span className="rounded-full bg-[#E9F6EE] px-2 py-0.5 text-[11px] text-[#15653D]">
                  Change seats
                </span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-muted-foreground">Train</p>
                  <p className="mt-1 text-sm font-medium">
                    {draft.trainName} #{draft.trainNumber}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Date and time</p>
                  <p className="mt-1 text-sm font-medium">
                    {formatDate(draft.date)} · {draft.departureTime}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Route</p>
                  <p className="mt-1 text-sm font-medium">
                    {draft.from.city} ({draft.departureTime}) → {draft.to.city} (
                    {draft.arrivalTime})
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Class</p>
                  <p className="mt-1 text-sm font-medium">
                    {draft.className} · {draft.coach} · {draft.seats.join(", ")}
                  </p>
                </div>
              </div>
              <div className="mt-5 border-t border-border pt-4">
                <p className="text-xs text-muted-foreground">Passengers</p>
                <div className="mt-2 space-y-2">
                  {draft.passengers.map((passenger, index) => (
                    <div
                      key={index}
                      className="flex flex-wrap justify-between gap-2 text-sm"
                    >
                      <span className="font-medium">{passenger.name}</span>
                      <span className="text-muted-foreground">
                        {passenger.age} · {passenger.gender} · Seat{" "}
                        {draft.seats[index]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-5 sm:p-6">
              <h2 className="text-sm font-semibold">How would you like to pay?</h2>
              <p className="mt-1 text-xs text-muted-foreground">
                You choose the method on SSLCommerz&apos;s secure page.
              </p>
              <div className="mt-4 space-y-2">
                {METHODS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setMethod(item.id)}
                    className={`flex w-full items-center gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                      method === item.id
                        ? "border-[#15653D] bg-[#E9F6EE]/50"
                        : "border-border hover:border-[#15653D]/50"
                    }`}
                  >
                    <span
                      className={`flex size-4 shrink-0 items-center justify-center rounded-full border ${
                        method === item.id ? "border-[#15653D]" : "border-border"
                      }`}
                    >
                      {method === item.id ? (
                        <span className="size-2 rounded-full bg-[#15653D]" />
                      ) : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium">{item.label}</span>
                      <span className="block text-xs text-muted-foreground">
                        {item.hint}
                      </span>
                    </span>
                    {item.id === "bkash" ? (
                      <Image src={bkashLogo} alt="" width={40} height={18} className="h-5 w-auto object-contain" />
                    ) : null}
                    {item.id === "nagad" ? (
                      <Image src={nagadLogo} alt="" width={40} height={18} className="h-5 w-auto object-contain" />
                    ) : null}
                    {item.id === "card" ? (
                      <span className="text-[10px] font-bold tracking-tight text-[#1A1F71]">
                        VISA
                      </span>
                    ) : null}
                  </button>
                ))}
              </div>
              <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                <Lock className="size-4" aria-hidden />
                Trains fetch your ticket on SSLCommerz&apos;s secure page and never
                see your PIN or card details.
              </p>
            </section>
          </div>

          <aside className="h-fit space-y-4 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6">
            <p className="text-xs text-muted-foreground">Payment summary</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Fare × {draft.seats.length}
                </span>
                <span>৳{draft.fare * draft.seats.length}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  Service charge × {draft.seats.length}
                </span>
                <span>৳{SERVICE_CHARGE * draft.seats.length}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-semibold">
                <span>Total</span>
                <span>৳{total}</span>
              </div>
            </div>
            <label className="flex items-start gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 size-4 accent-[#15653D]"
              />
              I agree to the Terms of Service and Refund Policy.
            </label>
            <button
              type="button"
              onClick={pay}
              disabled={!agreed || paying}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#15653D] text-sm font-semibold text-white hover:bg-[#15653D]/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {paying ? (
                <LoaderCircle className="size-4 animate-spin" aria-hidden />
              ) : null}
              {paying ? "Processing..." : `Pay ৳${total}`}
            </button>
            <p className="text-center text-[11px] text-muted-foreground">
              Secured by SSLCommerz · bKash · Nagad · VISA · Mastercard
            </p>
          </aside>
        </div>
      </main>
    </div>
  );
}
