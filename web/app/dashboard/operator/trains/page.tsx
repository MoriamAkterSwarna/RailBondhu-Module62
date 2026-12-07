"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { api, fetchStations, type Station } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { SEAT_CLASSES, type Train } from "@/types/train";

export default function MyTrainsPage() {
  const { data: session } = authClient.useSession();
  const [trains, setTrains] = useState<Train[]>([]);
  const [stations, setStations] = useState<Station[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const operatorId = session?.user.id;

  useEffect(() => {
    if (!operatorId) return;

    let active = true;
    Promise.all([
      api<Train[]>(`/trains?operatorId=${encodeURIComponent(operatorId)}`),
      fetchStations(),
    ])
      .then(([data, stationList]) => {
        if (active) {
          setTrains(data);
          setStations(stationList);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            My trains
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Trains you submitted and their approval status.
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

      {error && (
        <div
          role="alert"
          className="rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      )}

      <section
        aria-labelledby="trains-heading"
        className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
      >
        <div className="border-b border-border px-5 py-4">
          <h2 id="trains-heading" className="text-base font-semibold text-foreground">
            All trains
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {trains.length} {trains.length === 1 ? "train" : "trains"} submitted
          </p>
        </div>

        {loading && (
          <p className="px-5 py-12 text-center text-sm text-muted-foreground">
            Loading trains...
          </p>
        )}

        {!loading && trains.length === 0 && (
          <div className="px-5 py-12 text-center">
            <p className="text-sm text-muted-foreground">
              You have not submitted any trains yet.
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
            <table className="w-full min-w-[860px] border-collapse text-left text-sm">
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
                    Classes
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {trains.map((train) => (
                  <tr key={train._id} className="align-top">
                    <td className="px-5 py-4">
                      <p className="font-medium text-foreground">{train.name}</p>
                      <p className="text-xs text-muted-foreground">
                        #{train.number}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      <p>{stationLabel(train.fromStationId)}</p>
                      <p>{stationLabel(train.toStationId)}</p>
                    </td>
                    <td className="px-4 py-4 text-muted-foreground">
                      <p>Dep {train.departureTime}</p>
                      <p>Arr {train.arrivalTime}</p>
                    </td>
                    <td className="px-4 py-4">
                      <ul className="space-y-1">
                        {train.classes.map((item) => (
                          <li
                            key={item.code}
                            className="text-xs text-muted-foreground"
                          >
                            {SEAT_CLASSES[item.code]} · ৳{item.fare} · {item.seats}{" "}
                            seats
                          </li>
                        ))}
                      </ul>
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={
                          train.status === "published"
                            ? "rounded-full bg-[#15653D]/10 px-2 py-1 text-[11px] font-medium capitalize text-[#15653D]"
                            : train.status === "rejected"
                              ? "rounded-full bg-destructive/10 px-2 py-1 text-[11px] font-medium capitalize text-destructive"
                              : "rounded-full bg-amber-50 px-2 py-1 text-[11px] font-medium capitalize text-amber-700"
                        }
                      >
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
