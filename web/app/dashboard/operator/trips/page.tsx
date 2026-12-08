"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { fetchOperatorBookings } from "@/lib/operator";
import { TripsList } from "@/components/dashboard/TripsList";
import type { TripBooking } from "@/types/booking";

export default function OperatorTripsPage() {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const [bookings, setBookings] = useState<TripBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const operatorId = session?.user.id;

  useEffect(() => {
    if (sessionPending) return;
    if (!operatorId) return;

    let active = true;
    fetchOperatorBookings()
      .then((result) => {
        if (active) {
          setBookings(result);
          setError("");
        }
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(
            cause instanceof Error ? cause.message : "Could not load trips",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [operatorId, sessionPending]);

  if (sessionPending) return null;

  if (!session) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <h1 className="text-lg font-semibold">Log in to see operator trips</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in with an operator account to view bookings and passengers for
          your trains.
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
        Bookings and passenger manifests for trips on your trains.
      </p>
      <TripsList
        bookings={bookings}
        loading={Boolean(operatorId) && loading}
        error={error}
      />
    </div>
  );
}
