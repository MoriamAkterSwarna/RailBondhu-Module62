import type { Metadata } from "next";
import Link from "next/link";
import { TrainForm } from "@/components/trains/TrainForm";
import { fetchStations } from "@/lib/api";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Add a train | RailBondhu",
};

export default async function AddTrainPage() {
  const stations = await fetchStations();

  return (
    <div>
      <Link
        href="/dashboard/operator/trains"
        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        ‹ My trains
      </Link>
      <h1 className="mt-3 font-heading text-2xl font-semibold">Add a train</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        New trains are reviewed by an admin before passengers can see them.
      </p>
      <TrainForm stations={stations} />
    </div>
  );
}
