"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Search } from "lucide-react";
import { toast } from "sonner";
import {
  fetchAdminTrains,
  setTrainStatus,
  type AdminTrain,
  type TrainStatus,
} from "@/lib/admin";
import { cn } from "@/lib/utils";

const TABS = [
  { value: "pending", label: "Pending" },
  { value: "published", label: "Published" },
  { value: "rejected", label: "Rejected" },
  { value: "all", label: "All" },
] as const;

type TabValue = (typeof TABS)[number]["value"];

const statusLabel: Record<TrainStatus, string> = {
  pending: "Pending review",
  published: "Published",
  rejected: "Rejected",
};

export default function TrainApprovalsPage() {
  const [trains, setTrains] = useState<AdminTrain[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<TabValue>("pending");
  const [query, setQuery] = useState("");
  const [working, setWorking] = useState<string[]>([]);

  useEffect(() => {
    let active = true;
    fetchAdminTrains()
      .then((result) => {
        if (active) setTrains(result);
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load trains");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const counts = useMemo(
    () => ({
      pending: trains.filter((item) => item.status === "pending").length,
      published: trains.filter((item) => item.status === "published").length,
      rejected: trains.filter((item) => item.status === "rejected").length,
      all: trains.length,
    }),
    [trains],
  );

  const visibleTrains = useMemo(() => {
    const term = query.trim().toLowerCase();
    return trains.filter((train) => {
      const matchesTab = tab === "all" || train.status === tab;
      const matchesQuery =
        !term ||
        `${train.name} ${train.number} ${train.operator.name}`
          .toLowerCase()
          .includes(term);
      return matchesTab && matchesQuery;
    });
  }, [trains, tab, query]);

  async function changeStatus(train: AdminTrain, status: TrainStatus) {
    if (working.includes(train.id)) return;
    setWorking((current) => [...current, train.id]);
    try {
      const updated = await setTrainStatus(train.id, status);
      setTrains((current) =>
        current.map((item) => (item.id === train.id ? updated : item)),
      );
      const verb =
        status === "published"
          ? "approved"
          : status === "rejected"
            ? "rejected"
            : "unpublished";
      toast.success(`${train.name} ${verb}`, {
        action: {
          label: "Undo",
          onClick: () => {
            void changeStatus(updated, train.status);
          },
        },
      });
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update train");
    } finally {
      setWorking((current) => current.filter((id) => id !== train.id));
    }
  }

  return (
    <div className="min-h-[70vh]">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Train approvals
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Review operator submissions and publish trains to passenger search.
        </p>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Approval status"
          className="flex flex-wrap items-center gap-1"
        >
          {TABS.map((item) => (
            <button
              key={item.value}
              type="button"
              role="tab"
              aria-selected={tab === item.value}
              onClick={() => setTab(item.value)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                tab === item.value
                  ? "bg-[#15653D]/10 text-[#15653D]"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-semibold",
                  tab === item.value
                    ? "bg-[#15653D] text-white"
                    : "bg-muted text-muted-foreground",
                )}
              >
                {counts[item.value]}
              </span>
            </button>
          ))}
        </div>

        <label className="relative block w-full sm:w-64">
          <span className="sr-only">Search trains</span>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Train name or number"
            className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20"
          />
        </label>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center gap-2 px-5 py-16 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" aria-hidden />
            Loading trains
          </div>
        ) : error ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-destructive">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-3 rounded-lg border border-border px-4 py-2 text-xs font-medium"
            >
              Try again
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                    <th scope="col" className="w-[22%] px-5 py-3 font-medium">
                      Train
                    </th>
                    <th scope="col" className="w-[18%] px-4 py-3 font-medium">
                      Operator
                    </th>
                    <th scope="col" className="w-[20%] px-4 py-3 font-medium">
                      Route &amp; time
                    </th>
                    <th scope="col" className="w-[20%] px-4 py-3 font-medium">
                      Class
                    </th>
                    <th scope="col" className="w-[20%] px-5 py-3 font-medium">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {visibleTrains.map((train) => (
                    <tr key={train.id} className="align-top text-xs">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-foreground">
                          {train.name}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          #{train.number}, added{" "}
                          {new Date(train.createdAt).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">
                          {train.operator.name}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {train.operator.email || "No email on file"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <p className="font-medium text-foreground">
                          {train.from.city || train.from.code} →{" "}
                          {train.to.city || train.to.code}
                        </p>
                        <p className="mt-0.5 text-muted-foreground">
                          {train.departureTime} → {train.arrivalTime}
                        </p>
                      </td>
                      <td className="px-4 py-4 leading-relaxed text-muted-foreground">
                        {train.classes.map((item) => (
                          <span key={item.code} className="block">
                            {item.label} ৳{item.fare} · {item.seats} seats
                          </span>
                        ))}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-medium",
                              train.status === "pending"
                                ? "bg-amber-50 text-amber-700"
                                : train.status === "published"
                                  ? "bg-[#15653D]/10 text-[#15653D]"
                                  : "bg-destructive/10 text-destructive",
                            )}
                          >
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                train.status === "pending"
                                  ? "bg-amber-500"
                                  : train.status === "published"
                                    ? "bg-[#15653D]"
                                    : "bg-destructive",
                              )}
                              aria-hidden
                            />
                            {statusLabel[train.status]}
                          </span>
                          {train.status !== "published" ? (
                            <button
                              type="button"
                              disabled={working.includes(train.id)}
                              onClick={() => changeStatus(train, "published")}
                              className="rounded-md bg-[#15653D] px-2 py-1 text-[11px] font-semibold text-white transition-colors hover:bg-[#15653D]/90 disabled:opacity-50"
                            >
                              Approve
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={working.includes(train.id)}
                              onClick={() => changeStatus(train, "pending")}
                              className="rounded-md border border-border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted disabled:opacity-50"
                            >
                              Unpublish
                            </button>
                          )}
                          {train.status === "pending" ? (
                            <button
                              type="button"
                              disabled={working.includes(train.id)}
                              onClick={() => changeStatus(train, "rejected")}
                              className="rounded-md border border-border px-2 py-1 text-[11px] font-medium transition-colors hover:bg-muted disabled:opacity-50"
                            >
                              Reject
                            </button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {visibleTrains.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-12 text-center text-sm text-muted-foreground"
                      >
                        No trains match the current filters.
                      </td>
                    </tr>
                  ) : null}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-3">
              <p className="text-xs text-muted-foreground">
                Showing {visibleTrains.length} of {trains.length} trains
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
