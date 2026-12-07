"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Ticket } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { fetchMyBookings, formatDate } from "@/lib/booking";
import type { Booking } from "@/types/booking";

const statusStyle: Record<Booking["status"], string> = {
  CONFIRMED: "bg-[#E9F6EE] text-[#15653D]",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  FAILED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
};

export default function PassengerBookingsPage() {
  const { data: session, isPending } = authClient.useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const email = session?.user.email;
    if (!email) return;
    let active = true;
    fetchMyBookings(email)
      .then((result) => {
        if (active) setBookings(result);
      })
      .catch(() => {
        if (active) setBookings([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [session?.user.email]);

  if (isPending) return null;

  if (!session) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <Ticket className="mx-auto size-8 text-muted-foreground" aria-hidden />
        <h1 className="mt-3 text-lg font-semibold">Log in to see your bookings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Guest tickets stay in the confirmation link sent to your email.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-flex h-10 items-center rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white"
        >
          Log in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">My bookings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Tickets booked with {session.user.email}.
      </p>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 p-10 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden /> Loading bookings
          </div>
        ) : bookings.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium">No bookings yet</p>
            <Link href="/search" className="mt-3 inline-block text-sm text-[#15653D]">
              Search trains →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {bookings.map((booking) => (
              <div
                key={booking.pnr}
                className="flex flex-wrap items-center justify-between gap-4 p-5"
              >
                <div>
                  <p className="font-semibold">
                    {booking.trainName} #{booking.trainNumber}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {booking.from.code} → {booking.to.code} · {formatDate(booking.date)} ·{" "}
                    {booking.departureTime}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyle[booking.status]}`}
                  >
                    {booking.status.replace("_", " ")}
                  </span>
                  <span className="font-mono text-sm font-semibold">
                    {booking.pnr}
                  </span>
                  <Link
                    href={`/booking/ticket?pnr=${booking.pnr}`}
                    className="h-9 inline-flex items-center rounded-lg bg-[#15653D] px-4 text-sm font-medium text-white"
                  >
                    View ticket
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
