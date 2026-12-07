import Link from "next/link";
import { CircleCheck, Clock3, CreditCard, HelpCircle, Ticket as TicketIcon } from "lucide-react";
import { BookingHeader } from "./BookingHeader";
import { BookingSteps } from "./BookingSteps";
import { TicketActions } from "./TicketActions";
import { formatDate, journeyDuration } from "@/lib/booking";
import type { Booking } from "@/types/booking";

function QrCode({ value }: { value: string }) {
  const size = 21;
  let seed = 7;
  for (const char of value) {
    seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
  }
  const cells: Array<{ x: number; y: number }> = [];
  const inFinder = (x: number, y: number) =>
    (x < 8 && y < 8) || (x > size - 9 && y < 8) || (x < 8 && y > size - 9);

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      seed = (seed * 1103515245 + 12345) >>> 0;
      if (!inFinder(x, y) && (seed >>> 16) % 100 > 52) {
        cells.push({ x, y });
      }
    }
  }

  for (const [ox, oy] of [
    [0, 0],
    [size - 7, 0],
    [0, size - 7],
  ]) {
    for (let y = 0; y < 7; y += 1) {
      for (let x = 0; x < 7; x += 1) {
        const border = x === 0 || x === 6 || y === 0 || y === 6;
        const center = x >= 2 && x <= 4 && y >= 2 && y <= 4;
        if (border || center) {
          cells.push({ x: (ox ?? 0) + x, y: (oy ?? 0) + y });
        }
      }
    }
  }

  return (
    <svg viewBox="0 0 21 21" className="size-28 text-foreground" aria-label={`Ticket code for ${value}`}>
      {cells.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width="1"
          height="1"
          fill="currentColor"
        />
      ))}
    </svg>
  );
}

const tips = [
  {
    icon: Clock3,
    title: "Arrive 30 minutes early",
    text: "Platform gates close 10 minutes before departure.",
  },
  {
    icon: CreditCard,
    title: "Carry your ID",
    text: "Matching ID is required for every passenger on this ticket.",
  },
  {
    icon: TicketIcon,
    title: "Refund and cancellation",
    text: "See the full policy for deadlines and charges.",
  },
  {
    icon: HelpCircle,
    title: "Need help?",
    text: "Ask RailBondhu about timetables, changes or seat rules.",
  },
] as const;

export function Ticket({ booking }: { booking: Booking }) {
  return (
    <div className="min-h-full bg-background">
      <BookingHeader />
      <BookingSteps current={4} />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#E9F6EE] text-[#15653D]">
            <CircleCheck className="size-7" aria-hidden />
          </span>
          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-4xl">
            You&apos;re booked
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your ticket is confirmed and on its way to +880 {booking.contact.phone} and{" "}
            {booking.contact.email}.
          </p>
        </div>

        <div className="mt-8 grid gap-0 overflow-hidden rounded-xl border border-border bg-card md:grid-cols-[minmax(0,1fr)_260px]">
          <div className="p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-md bg-[#15653D] text-white">
                  <TicketIcon className="size-4" aria-hidden />
                </span>
                <span className="text-sm font-semibold">RailBondhu e-ticket</span>
              </div>
              <span className="rounded-full bg-[#E9F6EE] px-2.5 py-1 text-xs font-medium text-[#15653D]">
                Confirmed
              </span>
            </div>

            <div className="mt-7 flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className="text-3xl font-semibold tracking-tight">
                  {booking.departureTime}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {booking.from.city} · {booking.from.code}
                </p>
              </div>
              <div className="flex min-w-40 flex-1 items-center gap-2 pb-2">
                <span className="size-2 shrink-0 rounded-full border-2 border-[#15653D]" />
                <span className="h-px flex-1 bg-border" />
                <span className="shrink-0 text-xs text-muted-foreground">
                  {journeyDuration(booking.departureTime, booking.arrivalTime)} · Direct
                </span>
                <span className="h-px flex-1 bg-border" />
                <span className="size-2 shrink-0 rounded-full bg-[#15653D]" />
              </div>
              <div className="sm:text-right">
                <p className="text-3xl font-semibold tracking-tight">
                  {booking.arrivalTime}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {booking.to.city} · {booking.to.code}
                </p>
              </div>
            </div>

            <div className="mt-7 grid gap-x-6 gap-y-4 border-t border-border pt-6 text-sm sm:grid-cols-2">
              <div>
                <p className="text-xs text-muted-foreground">Train</p>
                <p className="mt-1 font-medium">
                  {booking.trainName} #{booking.trainNumber}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Date</p>
                <p className="mt-1 font-medium">{formatDate(booking.date)}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Class</p>
                <p className="mt-1 font-medium">{booking.className}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Coach and seats</p>
                <p className="mt-1 font-medium">
                  {booking.coach} · {booking.seats.join(", ")}
                </p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-muted-foreground">Passengers</p>
                <p className="mt-1 font-medium">
                  {booking.passengers
                    .map(
                      (passenger, index) =>
                        `${passenger.name} (F-${index + 1} · ${booking.coach}-${booking.seats[index]})`,
                    )
                    .join(" · ")}
                </p>
              </div>
              <div className="sm:col-span-2 flex justify-between border-t border-border pt-4">
                <span className="text-muted-foreground">Fare paid</span>
                <span className="font-semibold">৳{booking.total}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 border-t border-border bg-muted/30 p-6 md:border-l md:border-t-0">
            <div>
              <p className="text-xs text-muted-foreground">PNR</p>
              <p className="mt-1 text-center text-2xl font-bold tracking-[0.2em]">
                {booking.pnr}
              </p>
            </div>
            <QrCode value={booking.pnr} />
            <p className="text-center text-xs text-muted-foreground">
              Show this code at the gate with your ID
            </p>
          </div>
        </div>

        <TicketActions pnr={booking.pnr} />

        <section className="mt-12">
          <h2 className="text-lg font-semibold">Before you travel</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {tips.map((tip) => (
              <div key={tip.title} className="rounded-lg border border-border bg-card p-4">
                <tip.icon className="size-5 text-[#15653D]" aria-hidden />
                <p className="mt-3 text-sm font-medium">{tip.title}</p>
                <p className="mt-1 text-xs text-muted-foreground">{tip.text}</p>
              </div>
            ))}
          </div>
        </section>

        <p className="mt-10 text-center text-sm">
          <Link href="/search" className="text-[#15653D] hover:underline">
            Book another trip
          </Link>
        </p>
      </main>
    </div>
  );
}
