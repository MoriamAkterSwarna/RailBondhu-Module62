"use client";

import { useEffect, useState } from "react";
import { Paginator } from "@/components/dashboard/Paginator";
import { TripsList } from "@/components/dashboard/TripsList";
import { fetchAdminBookings } from "@/lib/admin";
import type { Booking } from "@/types/booking";
import type { PaginationMeta } from "@/types/pagination";

export default function AdminTripsPage() {
  const [page, setPage] = useState(1);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminBookings({ page, limit: 10 })
      .then((result) => {
        if (active) {
          setBookings(result.data);
          setMeta(result.meta);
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
  }, [page]);

  const changePage = (next: number) => {
    if (next === page) return;
    setLoading(true);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">My trips</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        All booked trips and passenger manifests across RailBondhu.
      </p>
      <TripsList bookings={bookings} loading={loading && bookings.length === 0} error={error} />
      {meta ? (
        <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
          <Paginator meta={meta} disabled={loading} onPageChange={changePage} />
        </div>
      ) : null}
    </div>
  );
}
