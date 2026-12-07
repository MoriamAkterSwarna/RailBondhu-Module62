"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Search } from "lucide-react";
import { formatDate } from "@/lib/booking";
import type { TripBooking } from "@/types/booking";
import { cn } from "@/lib/utils";

const statuses = [
  { value: "all", label: "All" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PENDING_PAYMENT", label: "Pending" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "FAILED", label: "Failed" },
] as const;

const statusStyle: Record<TripBooking["status"], string> = {
  CONFIRMED: "bg-[#E9F6EE] text-[#15653D]",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  FAILED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
};

export function TripsList({
  bookings,
  loading,
  error,
}: {
  bookings: TripBooking[];
  loading: boolean;
  error: string;
}) {
  const [status, setStatus] = useState<(typeof statuses)[number]["value"]>("all");
  const [query, setQuery] = useState("");

  const visibleBookings = useMemo(() => {
    const term = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = status === "all" || booking.status === status;
      const searchable = [
        booking.pnr,
        booking.trainName,
        booking.trainNumber,
        booking.from.city,
        booking.from.code,
        booking.to.city,
        booking.to.code,
        ...booking.passengers.map((passenger) => passenger.name),
      ]
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!term || searchable.includes(term));
    });
  }, [bookings, query, status]);

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter trips by status"
          className="flex flex-wrap gap-1"
        >
          {statuses.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={status === item.value}
              onClick={() => setStatus(item.value)}
              className={cn(
                "rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                status === item.value
                  ? "bg-[#15653D]/10 text-[#15653D]"
                  : "text-muted-foreground hover:bg-muted",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:max-w-64">
          <span className="sr-only">Search trips</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="PNR, train, or passenger"
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20"
          />
        </label>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Loading trips
        </div>
      ) : error ? (
        <p
          role="alert"
          className="m-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </p>
      ) : visibleBookings.length === 0 ? (
        <div className="px-5 py-16 text-center text-sm text-muted-foreground">
          {bookings.length === 0
            ? "No trips have been booked yet."
            : "No trips match your filters."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium">
                  Trip
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Journey
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Passengers
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Seats
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Fare
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleBookings.map((booking) => (
                <tr key={booking.pnr} className="align-top">
                  <td className="px-5 py-4">
                    <Link
                      href={`/booking/ticket?pnr=${encodeURIComponent(booking.pnr)}`}
                      className="font-mono font-semibold text-[#15653D] hover:underline"
                    >
                      {booking.pnr}
                    </Link>
                    <p className="mt-1 font-medium text-foreground">
                      {booking.trainName} #{booking.trainNumber}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-foreground">
                      {booking.from.city || booking.from.code} →{" "}
                      {booking.to.city || booking.to.code}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {formatDate(booking.date)}
                    </p>
                    <p className="text-muted-foreground">
                      {booking.departureTime} → {booking.arrivalTime}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <ul className="space-y-1">
                      {booking.passengers.map((passenger, index) => (
                        <li
                          key={`${passenger.name}-${index}`}
                          className="text-foreground"
                        >
                          {passenger.name}
                          <span className="text-muted-foreground">
                            {" "}
                            · {passenger.age} · {passenger.gender}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">
                    <p>{booking.coach}</p>
                    <p>Seat {booking.seats.join(", ")}</p>
                    <p>{booking.className}</p>
                  </td>
                  <td className="px-4 py-4 font-medium text-foreground">
                    ৳{booking.total.toLocaleString("en-BD")}
                  </td>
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
          <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            Showing {visibleBookings.length} of {bookings.length} trips
          </div>
        </div>
      )}
    </div>
  );
}
