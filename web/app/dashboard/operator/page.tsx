"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Plus,
  TrainFront,
  Ticket,
  UsersRound,
  Wallet,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { MonthlyBookingsChart } from "@/components/dashboard/MonthlyBookingsChart";
import { api, fetchStations, type Station } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { fetchOperatorStats, type OperatorStats } from "@/lib/operator";
import type { Train } from "@/types/train";

export default function OperatorDashboardPage() {
  const { data: session } = authClient.useSession();
  const [trains, setTrains] = useState<Train[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [stats, setStats] = useState<OperatorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const operatorId = session?.user.id;

  useEffect(() => {
    if (!operatorId) return;

    let active = true;
    Promise.all([
      api<Train[]>(`/trains?operatorId=${encodeURIComponent(operatorId)}`),
      fetchStations(),
      fetchOperatorStats(operatorId),
    ])
      .then(([data, stationList, operatorStats]) => {
        if (active) {
          setTrains(data);
          setStations(stationList);
          setStats(operatorStats);
          setError(null);
        }
      })
      .catch((err: Error) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [operatorId]);

  const stationLabel = (id: string) => {
    const station = stations.find((item) => item._id === id);
    return station ? `${station.city} · ${station.code}` : id;
  };

  const cards = [
    {
      label: "My trains",
      value: stats ? stats.totalTrains : "—",
      hint: stats
        ? `${stats.pendingTrains} awaiting review`
        : "Loading from database",
      icon: TrainFront,
    },
    {
      label: "Confirmed bookings",
      value: stats ? stats.confirmedBookings : "—",
      hint: stats
        ? `${stats.totalBookings} total bookings`
        : "Loading from database",
      icon: Ticket,
    },
    {
      label: "Passengers carried",
      value: stats ? stats.totalPassengers : "—",
      hint: "Across confirmed bookings",
      icon: UsersRound,
    },
    {
      label: "Confirmed revenue",
      value: stats
        ? `৳${stats.revenue.toLocaleString("en-BD")}`
        : "—",
      hint: "From confirmed bookings",
      icon: Wallet,
    },
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Your trains and their approval status at a glance.
          </p>
        </div>
        <Link
          href="/dashboard/operator/trains/new"
          className={buttonVariants({
            className:
              "h-9 gap-1.5 rounded-lg bg-[#15653D] px-4 text-sm font-semibold text-white hover:bg-[#15653D]/90",
          })}
        >
          <Plus className="size-4" aria-hidden />
          Add train
        </Link>
      </div>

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

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <section
        aria-labelledby="my-trains-heading"
        className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-4">
          <div>
            <h2
              id="my-trains-heading"
              className="text-base font-semibold text-foreground"
            >
              My trains
            </h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Latest submissions and their current status
            </p>
          </div>
          <Link
            href="/dashboard/operator/trains"
            className="text-xs font-medium text-[#15653D] hover:underline"
          >
            View all
          </Link>
        </div>

        {loading && (
          <p className="px-5 py-10 text-center text-sm text-muted-foreground">
            Loading trains...
          </p>
        )}

        {!loading && trains.length === 0 && (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              You have not added a train yet.
            </p>
            <Link
              href="/dashboard/operator/trains/new"
              className="mt-3 inline-flex text-sm font-medium text-[#15653D] hover:underline"
            >
              Add your first train
            </Link>
          </div>
        )}

        {!loading && trains.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="px-5 py-3 font-medium">
                    Train
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Route
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Time
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {trains.map((train) => (
                  <tr key={train._id}>
                    <td className="px-5 py-3">
                      <p className="font-medium text-foreground">{train.name}</p>
                      <p className="text-xs text-muted-foreground">
                        #{train.number}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {stationLabel(train.fromStationId)} →{" "}
                      {stationLabel(train.toStationId)}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {train.departureTime} → {train.arrivalTime}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium capitalize text-amber-700">
                        {train.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
