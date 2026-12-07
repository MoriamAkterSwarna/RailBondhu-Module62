"use client";

import { useEffect, useState } from "react";
import { fetchAdminBookings } from "@/lib/admin";
import { TripsList } from "@/components/dashboard/TripsList";
import type { Booking } from "@/types/booking";

export default function AdminTripsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminBookings()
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
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">My trips</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        All booked trips and passenger manifests across RailBondhu.
      </p>
      <TripsList bookings={bookings} loading={loading} error={error} />
    </div>
  );
}
