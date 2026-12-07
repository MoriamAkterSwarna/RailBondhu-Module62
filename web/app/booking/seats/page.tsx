import type { Metadata } from "next";
import Link from "next/link";
import { SeatSelection } from "@/components/booking/SeatSelection";
import { fetchSeatMap } from "@/lib/booking";
import type { SeatMapResult } from "@/types/booking";
import type { SeatClassCode } from "@/types/train";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trip details | RailBondhu",
};

const value = (input: string | string[] | undefined) =>
  Array.isArray(input) ? input[0] : input;

export default async function SeatsPage({
  searchParams,
}: {
  searchParams: Promise<{
    train?: string | string[];
    date?: string | string[];
    from?: string | string[];
    to?: string | string[];
    class?: string | string[];
    passengers?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const train = value(params.train) ?? "";
  const date = value(params.date) ?? "";
  const classCode = value(params.class) ?? "";
  const requested = Number(value(params.passengers) ?? 1);
  const passengerCount = Math.min(4, Math.max(1, Number.isFinite(requested) ? requested : 1));

  if (!train || !date || !classCode) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">Invalid trip details</h1>
        <Link href="/search" className="mt-4 inline-block text-sm text-[#15653D]">
          Back to search
        </Link>
      </main>
    );
  }

  let map: SeatMapResult | null = null;
  try {
    map = await fetchSeatMap(train, date, classCode as SeatClassCode);
  } catch {
    map = null;
  }

  if (!map) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-xl font-semibold">This trip is no longer available</h1>
        <Link href="/search" className="mt-4 inline-block text-sm text-[#15653D]">
          Find another train
        </Link>
      </main>
    );
  }

  return <SeatSelection initialMap={map} passengerCount={passengerCount} />;
}
