import Link from "next/link";
import { TrainFront } from "lucide-react";

export function BookingHeader() {
  return (
    <header className="border-b border-border bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-[#15653D] text-white">
            <TrainFront className="size-4.5" aria-hidden />
          </span>
          <span className="font-heading text-lg font-semibold tracking-tight">
            RailBondhu
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/search" className="text-muted-foreground hover:text-foreground">
            Search trains
          </Link>
          <Link
            href="/dashboard/passenger"
            className="text-muted-foreground hover:text-foreground"
          >
            My bookings
          </Link>
        </nav>
      </div>
    </header>
  );
}
