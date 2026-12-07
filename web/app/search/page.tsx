import type { Metadata } from "next";
import { SearchResults } from "@/components/booking/SearchResults";
import { fetchStations } from "@/lib/api";
import { dateOptions, searchTrains } from "@/lib/booking";
import type { TrainSearchResult } from "@/types/booking";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search trains | RailBondhu",
  description: "Find seats on Bangladesh Railway intercity trains.",
};

const value = (input: string | string[] | undefined) =>
  Array.isArray(input) ? input[0] : input;

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    from?: string | string[];
    to?: string | string[];
    date?: string | string[];
  }>;
}) {
  const params = await searchParams;
  let stations: Awaited<ReturnType<typeof fetchStations>> = [];
  let trains: TrainSearchResult[] = [];
  let error = "";

  try {
    stations = await fetchStations();
  } catch {
    error = "Could not load stations. Is the API running?";
  }

  const from = value(params.from) ?? stations[0]?.code ?? "";
  const to = value(params.to) ?? stations[1]?.code ?? "";
  const date = value(params.date) ?? dateOptions(1)[0]?.value ?? "";

  if (!error && from && to && date) {
    try {
      trains = await searchTrains(from, to, date);
    } catch (cause) {
      error = cause instanceof Error ? cause.message : "Search failed";
    }
  }

  return (
    <main className="min-h-full bg-background">
      <SearchResults
        stations={stations}
        trains={trains}
        from={from}
        to={to}
        date={date}
        error={error}
      />
    </main>
  );
}
