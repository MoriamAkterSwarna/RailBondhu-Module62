"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { fetchMyBookings } from "@/lib/booking";
import { TripsList } from "@/components/dashboard/TripsList";
import type { Booking } from "@/types/booking";

export default function PassengerTripsPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const email = session?.user.email;

  useEffect(() => {
    if (sessionPending) return;
    if (!email) return;

    let active = true;
    fetchMyBookings(email)
      .then((result) => {
        if (active) {
          setBookings(result);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load trips");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [email, sessionPending]);

  if (sessionPending) return null;

  if (!session) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <h1 className="text-lg font-semibold">Log in to see your trips</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to view your tickets and journey details.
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
      <h1 className="text-2xl font-semibold tracking-tight">My trips</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Your tickets and passenger details for every booked journey.
      </p>
      <TripsList
        bookings={bookings}
        loading={Boolean(email) && loading}
        error={error}
      />
    </div>
  );
}
