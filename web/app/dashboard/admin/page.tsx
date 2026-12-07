"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ClipboardCheck,
  HandCoins,
  Ticket,
  TrainFront,
  Users,
} from "lucide-react";
import { MonthlyBookingsChart } from "@/components/dashboard/MonthlyBookingsChart";
import { fetchAdminStats, fetchAdminTrains, type AdminStats, type AdminTrain } from "@/lib/admin";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [pending, setPending] = useState<AdminTrain[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminStats(), fetchAdminTrains()])
      .then(([nextStats, trains]) => {
        if (!active) return;
        setStats(nextStats);
        setPending(trains.filter((train) => train.status === "pending").slice(0, 4));
      })
      .catch((cause: unknown) => {
        if (active) {
          setError(cause instanceof Error ? cause.message : "Could not load dashboard data");
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      label: "Total bookings",
      value: stats ? String(stats.totalBookings) : "—",
      hint: stats
        ? `${stats.confirmedBookings} confirmed · ${stats.pendingBookings} awaiting payment`
        : "Loading from database",
      icon: Ticket,
    },
    {
      label: "Train approvals",
      value: stats ? String(stats.pendingTrains) : "—",
      hint: stats ? `${stats.publishedTrains} published trains` : "Loading from database",
      icon: ClipboardCheck,
    },
    {
      label: "Registered users",
      value: stats ? String(stats.registeredUsers) : "—",
      hint: stats
        ? `${stats.totalPassengers.toLocaleString("en-BD")} passengers · ${stats.totalStations} stations`
        : "Loading from database",
      icon: Users,
    },
    {
      label: "Confirmed revenue",
      value: stats ? `৳${stats.revenue.toLocaleString("en-BD")}` : "—",
      hint: stats ? `From ${stats.confirmedBookings} confirmed bookings` : "Loading from database",
      icon: HandCoins,
    },
  ] as const;

  const actions = [
    {
      label: "Review train approvals",
      description: `${stats?.pendingTrains ?? 0} pending requests`,
      href: "/dashboard/admin/train-approvals",
      icon: ClipboardCheck,
    },
    {
      label: "View bookings",
      description: `${stats?.totalBookings ?? 0} total bookings`,
      href: "/dashboard/admin/bookings",
      icon: Ticket,
    },
    {
      label: "Manage stations",
      description: `${stats?.totalStations ?? 0} stations on file`,
      href: "/dashboard/admin/stations",
      icon: TrainFront,
    },
    {
      label: "Search trains",
      description: `${stats?.publishedTrains ?? 0} published trains`,
      href: "/search",
      icon: ArrowUpRight,
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Overview
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Live numbers from RailBondhu&apos;s database.
        </p>
      </div>

      {error ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="rounded-xl border border-border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <span className="flex size-8 items-center justify-center rounded-lg bg-[#15653D]/10 text-[#15653D]">
                  <Icon className="size-4" aria-hidden />
                </span>
              </div>
              <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>
            </div>
          );
        })}
      </div>

      {stats ? <MonthlyBookingsChart data={stats.monthly} /> : null}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <section
          aria-labelledby="approvals-heading"
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2
                id="approvals-heading"
                className="text-base font-semibold text-foreground"
              >
                Pending train approvals
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                {stats?.pendingTrains ?? 0} requests are waiting for your review
              </p>
            </div>
            <Link
              href="/dashboard/admin/train-approvals"
              className="inline-flex items-center gap-1 text-xs font-medium text-[#15653D] hover:underline"
            >
              View all
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>

          <ul className="mt-4 divide-y divide-border">
            {pending.map((train) => (
              <li
                key={train.id}
                className="flex items-center justify-between gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">
                    {train.name} #{train.number}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {train.from.city || train.from.code} →{" "}
                    {train.to.city || train.to.code} · {train.operator.name}
                  </p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">
                  {new Date(train.createdAt).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                  })}
                </span>
              </li>
            ))}
            {pending.length === 0 ? (
              <li className="py-6 text-center text-sm text-muted-foreground">
                No trains are waiting for approval.
              </li>
            ) : null}
          </ul>
        </section>

        <section
          aria-labelledby="quick-actions-heading"
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <h2
            id="quick-actions-heading"
            className="text-base font-semibold text-foreground"
          >
            Quick actions
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Jump back into your most used tools
          </p>

          <ul className="mt-4 space-y-2">
            {actions.map((action) => {
              const Icon = action.icon;
              return (
                <li key={action.label}>
                  <Link
                    href={action.href}
                    className="flex items-center gap-3 rounded-lg border border-border px-3 py-2.5 transition-colors hover:bg-muted"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#15653D]/10 text-[#15653D]">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">
                        {action.label}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted-foreground"
                      aria-hidden
                    />
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
