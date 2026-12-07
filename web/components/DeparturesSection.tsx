"use client";

import Link from "next/link";
import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronRight } from "lucide-react";
import kamalapurPhoto from "@/app/assets/Photo___Kamalapur_Railway_Station.png";
import type { ScheduleTrain } from "@/types/schedule";

type SeatLevel = "available" | "low" | "soldout";

function SeatStatus({ status, label }: { status: SeatLevel; label: string }) {
  const dotColor =
    status === "low"
      ? "bg-amber-500"
      : status === "soldout"
        ? "bg-muted-foreground/40"
        : "bg-[#15653D]";

  return (
    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <span className={`size-1.5 rounded-full ${dotColor}`} aria-hidden />
      {label}
    </span>
  );
}

export function DeparturesSection({
  trips,
  date,
  error,
}: {
  trips: ScheduleTrain[];
  date: string;
  error?: string;
}) {
  const [destination, setDestination] = useState("All");

  const destinations = Array.from(
    new Set(trips.map((trip) => trip.to.city || trip.to.code)),
  );
  const filters = [
    { label: "All", count: trips.length },
    ...destinations.map((city) => ({
      label: city,
      count: trips.filter(
        (trip) => (trip.to.city || trip.to.code) === city,
      ).length,
    })),
  ];

  const visible = trips.filter(
    (trip) =>
      destination === "All" ||
      (trip.to.city || trip.to.code) === destination,
  );

  const formattedDate = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(new Date(`${date}T00:00:00`));

  return (
    <section
      aria-labelledby="departures-heading"
      className="border-t border-border bg-background px-4 py-16 sm:px-6 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-14">
          <div>
            <h2
              id="departures-heading"
              className="text-3xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-4xl md:text-5xl"
            >
              On the rails today.
            </h2>
            <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
              Trains currently on the schedule. Pick one to see seats and fares
              for your journey date.
            </p>

            <figure className="mt-8">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl">
                <Image
                  src={kamalapurPhoto}
                  alt="Kamalapur Railway Station in Dhaka"
                  fill
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-3 text-sm">
                <span className="font-medium text-foreground">
                  Kamalapur Railway Station, Dhaka
                </span>
                <span className="mt-0.5 block text-muted-foreground">
                  কমলাপুর রেলওয়ে স্টেশন
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  Opened in 1969, designed by Daniel Dunham and Robert Boughey.
                </span>
              </figcaption>
            </figure>
          </div>

          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-semibold text-foreground">
                  Upcoming departures
                </h3>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {formattedDate} · {trips.length} trains on the schedule
                </p>
              </div>
              <Link
                href="/search"
                className="inline-flex items-center gap-1 text-sm font-medium text-[#15653D] transition-colors hover:text-[#15653D]/80"
              >
                Full timetable
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>

            <div
              role="tablist"
              aria-label="Filter departures"
              className="mt-6 flex flex-wrap gap-x-5 gap-y-2 border-b border-border"
            >
              {filters.map((filter) => (
                <button
                  key={filter.label}
                  type="button"
                  role="tab"
                  aria-selected={destination === filter.label}
                  onClick={() => setDestination(filter.label)}
                  className={`-mb-px flex items-baseline gap-1.5 border-b-2 pb-3 text-sm transition-colors ${
                    destination === filter.label
                      ? "border-foreground font-medium text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {filter.label}
                  <span className="text-xs text-muted-foreground">
                    {filter.count}
                  </span>
                </button>
              ))}
            </div>

            {error ? (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            ) : (
              <ul className="mt-1">
                {visible.map((trip, index) => {
                const level: SeatLevel =
                  trip.seats === 0
                    ? "soldout"
                    : trip.seats <= 10
                      ? "low"
                      : "available";
                  return (
                    <li key={trip.id}>
                      <Link
                        href={`/search?from=${encodeURIComponent(trip.from.code)}&to=${encodeURIComponent(trip.to.code)}&date=${date}`}
                        className={`flex w-full items-center gap-3 border-b border-border px-3 py-4 text-left transition-colors hover:bg-muted/50 sm:gap-4 ${
                          index === 0 ? "bg-muted/40" : ""
                        }`}
                      >
                        <span className="w-14 shrink-0 text-base font-semibold tabular-nums text-foreground sm:w-16 sm:text-lg">
                          {trip.departureTime}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground sm:text-base">
                            {trip.name}
                          </span>
                          <span className="mt-0.5 block truncate text-sm text-muted-foreground">
                            to {trip.to.city || trip.to.code} · from{" "}
                            {trip.from.city || trip.from.code}
                          </span>
                        </span>
                        <span className="hidden shrink-0 sm:block">
                          <SeatStatus
                            status={level}
                            label={
                              trip.seats === 0
                                ? "No seats"
                                : `${trip.seats} seats`
                            }
                          />
                        </span>
                        <ChevronRight
                          className="size-4 shrink-0 text-muted-foreground"
                          aria-hidden
                        />
                      </Link>
                    </li>
                  );
                })}
                {visible.length === 0 ? (
                  <li className="px-3 py-12 text-center text-sm text-muted-foreground">
                    No trains are on the schedule yet.
                  </li>
                ) : null}
              </ul>
            )}

            <p className="mt-4 text-xs text-muted-foreground">
              Times and seat counts come from the live train database.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
