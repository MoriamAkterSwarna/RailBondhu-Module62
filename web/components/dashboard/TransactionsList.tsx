"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { LoaderCircle, Search } from "lucide-react";
import type { Transaction, TransactionStatus } from "@/types/transaction";
import { cn } from "@/lib/utils";

const statuses = [
  { value: "all", label: "All" },
  { value: "PAID", label: "Paid" },
  { value: "PENDING", label: "Pending" },
  { value: "FAILED", label: "Failed" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

const statusStyle: Record<TransactionStatus, string> = {
  PAID: "bg-[#E9F6EE] text-[#15653D]",
  PENDING: "bg-amber-50 text-amber-700",
  FAILED: "bg-destructive/10 text-destructive",
  CANCELLED: "bg-muted text-muted-foreground",
};

const formatTimestamp = (value: string) =>
  new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));

export function TransactionsList({
  transactions,
  loading,
  error,
}: {
  transactions: Transaction[];
  loading: boolean;
  error: string;
}) {
  const [status, setStatus] = useState<(typeof statuses)[number]["value"]>(
    "all",
  );
  const [query, setQuery] = useState("");

  const visibleTransactions = useMemo(() => {
    const term = query.trim().toLowerCase();
    return transactions.filter((transaction) => {
      const matchesStatus = status === "all" || transaction.status === status;
      const searchable = [
        transaction.transactionId,
        transaction.booking?.pnr,
        transaction.booking?.trainName,
        transaction.booking?.trainNumber,
        transaction.customerDetails.name,
        transaction.customerDetails.email,
        transaction.bankTranId,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return matchesStatus && (!term || searchable.includes(term));
    });
  }, [query, status, transactions]);

  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
      <div className="flex flex-col gap-4 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter transactions by status"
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
        <label className="relative block w-full sm:max-w-72">
          <span className="sr-only">Search transactions</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Transaction, booking, or customer"
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20"
          />
        </label>
      </div>

      {loading ? (
        <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Loading transactions
        </div>
      ) : error ? (
        <p
          role="alert"
          className="m-5 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
        >
          {error}
        </p>
      ) : visibleTransactions.length === 0 ? (
        <div className="px-5 py-16 text-center text-sm text-muted-foreground">
          {transactions.length === 0
            ? "No transactions have been recorded yet."
            : "No transactions match your filters."}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="px-5 py-3 font-medium">
                  Transaction
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Booking / trip
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Customer
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Amount
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Payment
                </th>
                <th scope="col" className="px-5 py-3 font-medium">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {visibleTransactions.map((transaction) => (
                <tr key={transaction.transactionId} className="align-top">
                  <td className="px-5 py-4">
                    <p className="font-mono font-semibold text-foreground">
                      {transaction.transactionId}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {formatTimestamp(transaction.createdAt)}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    {transaction.booking ? (
                      <>
                        <Link
                          href={`/booking/ticket?pnr=${encodeURIComponent(transaction.booking.pnr)}`}
                          className="font-mono font-semibold text-[#15653D] hover:underline"
                        >
                          {transaction.booking.pnr}
                        </Link>
                        <p className="mt-1 font-medium text-foreground">
                          {transaction.booking.trainName} #
                          {transaction.booking.trainNumber}
                        </p>
                        <p className="mt-1 text-muted-foreground">
                          {transaction.booking.from.code} →{" "}
                          {transaction.booking.to.code} ·{" "}
                          {transaction.booking.date}
                        </p>
                      </>
                    ) : (
                      <span className="text-muted-foreground">
                        No linked ticket
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-medium text-foreground">
                      {transaction.customerDetails.name}
                    </p>
                    <p className="mt-1 text-muted-foreground">
                      {transaction.customerDetails.email}
                    </p>
                  </td>
                  <td className="px-4 py-4 font-semibold text-foreground">
                    {transaction.currency === "BDT" ? "৳" : `${transaction.currency} `}
                    {transaction.amount.toLocaleString("en-BD")}
                  </td>
                  <td className="px-4 py-4 text-muted-foreground">
                    {transaction.cardType ?? transaction.bankTranId ?? "—"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-2 py-1 text-[11px] font-medium ${statusStyle[transaction.status]}`}
                    >
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            Showing {visibleTransactions.length} of {transactions.length} transactions
          </div>
        </div>
      )}
    </div>
  );
}
