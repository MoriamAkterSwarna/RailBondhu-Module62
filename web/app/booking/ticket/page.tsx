import type { Metadata } from "next";
import Link from "next/link";
import { Ticket } from "@/components/booking/Ticket";
import { fetchBooking } from "@/lib/booking";
import type { Booking } from "@/types/booking";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Your ticket | RailBondhu",
};

export default async function TicketPage({
  searchParams,
}: {
  searchParams: Promise<{ pnr?: string | string[] }>;
}) {
  const { pnr: raw } = await searchParams;
  const pnr = Array.isArray(raw) ? raw[0] : raw;

  if (!pnr) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">No ticket selected</h1>
        <Link href="/dashboard/passenger" className="mt-4 inline-block text-sm text-[#15653D]">
          View my bookings
        </Link>
      </main>
    );
  }

  let booking: Booking | null = null;
  try {
    booking = await fetchBooking(pnr);
  } catch {
    booking = null;
  }

  if (!booking) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Ticket not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Check the PNR or look in My bookings.
        </p>
      </main>
    );
  }

  if (booking.status !== "CONFIRMED") {
    return (
      <main className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="text-xl font-semibold">Payment is still being verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your booking {booking.pnr} is {booking.status.toLowerCase()}. Refresh
          this page in a moment.
        </p>
        <Link
          href={`/booking/ticket?pnr=${booking.pnr}`}
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white"
        >
          Refresh
        </Link>
      </main>
    );
  }

  return <Ticket booking={booking} />;
}
