"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import { fetchAdminBookings } from "@/lib/admin";
import { formatDate } from "@/lib/booking";
import type { Booking } from "@/types/booking";

const statusStyle: Record<Booking["status"], string> = {
  CONFIRMED: "bg-[#E9F6EE] text-[#15653D]",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  FAILED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminBookings()
      .then((result) => {
        if (active) setBookings(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load bookings");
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
      <h1 className="text-2xl font-semibold tracking-tight">Bookings</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        All tickets created on RailBondhu.
      </p>

      {error ? (
        <p className="mt-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card">
        {loading ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Loading bookings
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-5 py-16 text-center text-sm text-muted-foreground">
            No bookings have been created yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-5 py-3 font-medium">PNR</th>
                  <th className="px-4 py-3 font-medium">Train</th>
                  <th className="px-4 py-3 font-medium">Journey</th>
                  <th className="px-4 py-3 font-medium">Passengers</th>
                  <th className="px-4 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((booking) => (
                  <tr key={booking.pnr} className="align-top">
                    <td className="px-5 py-4">
                      <Link
                        href={`/booking/ticket?pnr=${booking.pnr}`}
                        className="font-mono font-semibold text-[#15653D] hover:underline"
                      >
                        {booking.pnr}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <span className="font-medium">{booking.trainName}</span>
                      <span className="block text-muted-foreground">
                        #{booking.trainNumber}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      <span>
                        {booking.from.code} → {booking.to.code}
                      </span>
                      <span className="block text-muted-foreground">
                        {formatDate(booking.date)} · {booking.departureTime}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      {booking.passengers.map((item) => item.name).join(", ")}
                    </td>
                    <td className="px-4 py-4 font-medium">৳{booking.total}</td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2 py-1 text-[11px] font-medium ${statusStyle[booking.status]}`}
                      >
                        {booking.status.replace("_", " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
