"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { LoaderCircle, Search } from "lucide-react";
import { Paginator } from "@/components/dashboard/Paginator";
import { fetchAdminBookings } from "@/lib/admin";
import { formatDate } from "@/lib/booking";
import { cn } from "@/lib/utils";
import type { Booking } from "@/types/booking";
import type { PaginationMeta } from "@/types/pagination";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PENDING_PAYMENT", label: "Pending" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "FAILED", label: "Failed" },
] as const;

const statusStyle: Record<Booking["status"], string> = {
  CONFIRMED: "bg-[#E9F6EE] text-[#15653D]",
  PENDING_PAYMENT: "bg-amber-50 text-amber-700",
  FAILED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
};

export default function AdminBookingsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchAdminBookings({ page, limit: 10, status, search })
      .then((result) => {
        if (!active) return;
        setBookings(result.data);
        setMeta(result.meta);
        setError("");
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
  }, [page, status, search]);

  const changePage = (next: number) => {
    if (next === page) return;
    setLoading(true);
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const changeStatus = (next: string) => {
    if (next === status) return;
    setLoading(true);
    setStatus(next);
    setPage(1);
  };

  const submitSearch = (value: string) => {
    const term = value.trim();
    if (term === search) return;
    setLoading(true);
    setSearch(term);
    setPage(1);
  };

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    submitSearch(searchInput);
  };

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
        <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter bookings by status"
            className="flex flex-wrap gap-1"
          >
            {STATUS_TABS.map((item) => (
              <button
                key={item.value || "all"}
                type="button"
                role="tab"
                aria-selected={status === item.value}
                onClick={() => changeStatus(item.value)}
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

          <form
            onSubmit={handleSearchSubmit}
            className="flex w-full items-center gap-2 sm:max-w-72"
          >
            <label className="relative block flex-1">
              <span className="sr-only">Search by PNR</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <input
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search PNR (press Enter)"
                className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20"
              />
            </label>
          </form>
        </div>

        {loading && bookings.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Loading bookings
          </div>
        ) : bookings.length === 0 ? (
          <div className="px-5 py-16 text-center text-sm text-muted-foreground">
            {status || search
              ? "No bookings match the current filters."
              : "No bookings have been created yet."}
          </div>
        ) : (
          <>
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

            {meta ? (
              <Paginator meta={meta} disabled={loading} onPageChange={changePage} />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
