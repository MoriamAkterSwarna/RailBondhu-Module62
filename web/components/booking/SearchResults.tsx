"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock3,
  SlidersHorizontal,
  TrainFront,
} from "lucide-react";
import type { Station } from "@/lib/api";
import { dateOptions, journeyDuration } from "@/lib/booking";
import type { TrainSearchResult } from "@/types/booking";
import { SEAT_CLASSES, type SeatClassCode } from "@/types/train";

type Props = {
  stations: Station[];
  trains: TrainSearchResult[];
  from: string;
  to: string;
  date: string;
  error: string;
};

const TIME_BUCKETS = [
  { id: "early", label: "Early 00–06", from: 0, to: 6 },
  { id: "morning", label: "Morning 06–12", from: 6, to: 12 },
  { id: "afternoon", label: "Afternoon 12–18", from: 12, to: 18 },
  { id: "night", label: "Night 18–24", from: 18, to: 24 },
] as const;

const SORTS = ["Sort", "Departure", "Lowest fare", "Duration", "Seats available"] as const;

const hour = (time: string) => Number(time.split(":")[0] ?? 0);

export function SearchResults({
  stations,
  trains,
  from,
  to,
  date,
  error,
}: Props) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draftFrom, setDraftFrom] = useState(from);
  const [draftTo, setDraftTo] = useState(to);
  const [draftDate, setDraftDate] = useState(date);
  const [times, setTimes] = useState<string[]>([]);
  const [classes, setClasses] = useState<SeatClassCode[]>([]);
  const [availableOnly, setAvailableOnly] = useState(false);
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Sort");
  const [selectedClass, setSelectedClass] = useState<
    Record<string, SeatClassCode>
  >({});

  const dates = dateOptions(7);
  const fromCity = stations.find((item) => item.code === from)?.city ?? from;
  const toCity = stations.find((item) => item.code === to)?.city ?? to;

  function goToSearch(nextFrom: string, nextTo: string, nextDate: string) {
    const query = new URLSearchParams({
      from: nextFrom,
      to: nextTo,
      date: nextDate,
    });
    router.push(`/search?${query.toString()}`);
  }

  const visibleTrains = useMemo(() => {
    const filtered = trains.filter((train) => {
      const matchTime =
        times.length === 0 ||
        times.some((bucket) => {
          const found = TIME_BUCKETS.find((item) => item.id === bucket);
          return found ? hour(train.departureTime) >= found.from && hour(train.departureTime) < found.to : false;
        });
      const matchClass =
        classes.length === 0 ||
        train.classes.some((item) => classes.includes(item.code));
      const matchAvailable =
        !availableOnly ||
        train.classes.some((item) => item.available > 0);
      return matchTime && matchClass && matchAvailable;
    });

    const fare = (train: TrainSearchResult) =>
      Math.min(...train.classes.map((item) => item.fare));
    const seats = (train: TrainSearchResult) =>
      Math.max(...train.classes.map((item) => item.available));

    return [...filtered].sort((a, b) => {
      if (sort === "Departure") return a.departureTime.localeCompare(b.departureTime);
      if (sort === "Lowest fare") return fare(a) - fare(b);
      if (sort === "Duration") {
        return (
          journeyDuration(a.departureTime, a.arrivalTime).localeCompare(
            journeyDuration(b.departureTime, b.arrivalTime),
          )
        );
      }
      if (sort === "Seats available") return seats(b) - seats(a);
      return 0;
    });
  }, [trains, times, classes, availableOnly, sort]);

  function toggle<T>(list: T[], value: T, setter: (next: T[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function selectSeats(train: TrainSearchResult) {
    const chosen =
      selectedClass[train.id] ??
      train.classes.find((item) => item.available > 0)?.code ??
      train.classes[0]?.code;
    if (!chosen) return;
    const query = new URLSearchParams({
      train: train.id,
      date,
      from,
      to,
      class: chosen,
    });
    router.push(`/booking/seats?${query.toString()}`);
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 md:py-8">
      <div className="rounded-xl border border-border bg-card px-5 py-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Results</p>
            <h1 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
              {fromCity} → {toCity}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {dateOptions(7).find((item) => item.value === date)
                ? `${dateOptions(7).find((item) => item.value === date)?.weekday}, ${date}`
                : date}{" "}
              · Any classes
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditing((current) => !current)}
            className="h-9 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted"
          >
            {editing ? "Close" : "Edit search"}
          </button>
        </div>

        {editing ? (
          <div className="mt-5 grid gap-3 border-t border-border pt-5 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
            <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
              From
              <select
                value={draftFrom}
                onChange={(event) => setDraftFrom(event.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                {stations.map((station) => (
                  <option key={station._id} value={station.code}>
                    {station.city} · {station.name} ({station.code})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
              To
              <select
                value={draftTo}
                onChange={(event) => setDraftTo(event.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              >
                {stations.map((station) => (
                  <option key={station._id} value={station.code}>
                    {station.city} · {station.name} ({station.code})
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-1.5 text-xs font-medium text-muted-foreground">
              Date
              <input
                type="date"
                value={draftDate}
                onChange={(event) => setDraftDate(event.target.value)}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground"
              />
            </label>
            <button
              type="button"
              onClick={() => goToSearch(draftFrom, draftTo, draftDate)}
              className="h-10 rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white hover:bg-[#15653D]/90"
            >
              Search
            </button>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card px-2 py-2">
        <button
          type="button"
          aria-label="Previous days"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
        >
          <ChevronLeft className="size-4" aria-hidden />
        </button>
        {dates.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => goToSearch(from, to, item.value)}
            className={`min-w-24 shrink-0 rounded-lg px-3 py-2 text-center text-xs transition-colors ${
              item.value === date
                ? "bg-[#E9F6EE] text-[#15653D] ring-1 ring-[#15653D]/30"
                : "text-muted-foreground hover:bg-muted"
            }`}
          >
            <span className="block">{item.weekday}</span>
            <span className="mt-0.5 block font-semibold">from ৳{695}</span>
          </button>
        ))}
        <button
          type="button"
          aria-label="Next days"
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"
        >
          <ChevronRight className="size-4" aria-hidden />
        </button>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="h-fit rounded-xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <SlidersHorizontal className="size-4" aria-hidden /> Filters
            </p>
            <button
              type="button"
              onClick={() => {
                setTimes([]);
                setClasses([]);
                setAvailableOnly(false);
              }}
              className="text-xs font-medium text-[#15653D] hover:underline"
            >
              Clear all
            </button>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold text-foreground">Departure time</p>
            <div className="mt-2 space-y-2">
              {TIME_BUCKETS.map((bucket) => (
                <label key={bucket.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={times.includes(bucket.id)}
                    onChange={() => toggle(times, bucket.id, setTimes)}
                    className="size-4 accent-[#15653D]"
                  />
                  <span className="text-muted-foreground">{bucket.label}</span>
                  <span className="ml-auto text-xs text-muted-foreground">
                    {trains.filter((train) => hour(train.departureTime) >= bucket.from && hour(train.departureTime) < bucket.to).length}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-5 border-t border-border pt-4">
            <p className="text-xs font-semibold text-foreground">Class</p>
            <div className="mt-2 space-y-2">
              {(Object.keys(SEAT_CLASSES) as SeatClassCode[]).map((code) => (
                <label key={code} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={classes.includes(code)}
                    onChange={() => toggle(classes, code, setClasses)}
                    className="size-4 accent-[#15653D]"
                  />
                  <span className="text-muted-foreground">{SEAT_CLASSES[code]}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <span className="text-sm">Available seats only</span>
            <button
              type="button"
              role="switch"
              aria-checked={availableOnly}
              onClick={() => setAvailableOnly((current) => !current)}
              className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                availableOnly ? "bg-[#15653D]" : "bg-muted"
              }`}
            >
              <span
                className={`size-5 rounded-full bg-white shadow transition-transform ${
                  availableOnly ? "translate-x-5" : ""
                }`}
              />
            </button>
          </div>
        </aside>

        <section className="min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">
                {visibleTrains.length} trains
              </span>{" "}
              · Live seats update as you book
            </p>
            <div className="flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card p-1">
              {SORTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setSort(item)}
                  className={`rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                    sort === item
                      ? "bg-muted font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {error ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6 text-sm text-destructive">
              {error}
            </div>
          ) : null}

          {!error && visibleTrains.length === 0 ? (
            <div className="rounded-xl border border-border bg-card p-10 text-center">
              <TrainFront className="mx-auto size-8 text-muted-foreground" aria-hidden />
              <p className="mt-3 font-medium">No trains found for this route</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Try another date or edit your search.
              </p>
            </div>
          ) : null}

          {visibleTrains.map((train, index) => {
            const chosen =
              selectedClass[train.id] ??
              train.classes.find((item) => item.available > 0)?.code ??
              train.classes[0]?.code;
            return (
              <article
                key={train.id}
                className="rounded-xl border border-border bg-card p-5 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-lg font-semibold text-foreground">
                        {train.name}
                      </h2>
                      <span className="text-xs text-muted-foreground">
                        #{train.number}
                      </span>
                      {index === 0 ? (
                        <span className="rounded-full bg-[#E9F6EE] px-2 py-0.5 text-[11px] font-medium text-[#15653D]">
                          ✓ Fastest
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Off day: {train.status === "published" ? "None" : "Schedule varies"}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">Live seats, updated now</p>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-[100px_minmax(0,1fr)_100px] sm:items-center">
                  <div>
                    <p className="text-2xl font-semibold tracking-tight">
                      {train.departureTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {train.from.city} · {train.from.code}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="size-2 shrink-0 rounded-full border-2 border-[#15653D]" />
                    <span className="h-px flex-1 bg-border" />
                    <span className="shrink-0 text-xs text-muted-foreground">
                      {journeyDuration(train.departureTime, train.arrivalTime)} · Direct
                    </span>
                    <span className="h-px flex-1 bg-border" />
                    <span className="size-2 shrink-0 rounded-full bg-[#15653D]" />
                  </div>
                  <div className="sm:text-right">
                    <p className="text-2xl font-semibold tracking-tight">
                      {train.arrivalTime}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {train.to.city} · {train.to.code}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-2 sm:grid-cols-4">
                  {train.classes.map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() =>
                        setSelectedClass((current) => ({
                          ...current,
                          [train.id]: item.code,
                        }))
                      }
                      className={`rounded-lg border px-3 py-2.5 text-left transition-colors ${
                        chosen === item.code
                          ? "border-[#15653D] bg-[#E9F6EE]/60"
                          : "border-border hover:border-[#15653D]/50"
                      }`}
                    >
                      <p className="text-xs font-medium">{item.label}</p>
                      <p className="mt-1 text-sm font-semibold">৳{item.fare}</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          item.available > 0
                            ? "text-[#15653D]"
                            : "text-muted-foreground"
                        }`}
                      >
                        {item.available > 0 ? `${item.available} of ${item.seats} left` : "Sold out"}
                      </p>
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock3 className="size-3.5" aria-hidden /> Free cancellation up to 24h before
                  </p>
                  <button
                    type="button"
                    onClick={() => selectSeats(train)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white hover:bg-[#15653D]/90"
                  >
                    Select seats
                    <ArrowRight className="size-4" aria-hidden />
                  </button>
                </div>
              </article>
            );
          })}

          <p className="pb-6 text-center text-xs text-muted-foreground">
            <Link href="/" className="hover:underline">
              Back to home
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
