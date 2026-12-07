"use client";

import Link from "next/link";
import { toast } from "sonner";

export function TicketActions({ pnr }: { pnr: string }) {
  function copy(text: string, message: string) {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success(message))
      .catch(() => toast.error("Could not copy to clipboard"));
  }

  async function share() {
    const url = `${window.location.origin}/booking/ticket?pnr=${pnr}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "RailBondhu e-ticket", url });
        return;
      } catch {
        return;
      }
    }
    copy(url, "Ticket link copied");
  }

  const buttonClassName =
    "inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background px-4 text-sm font-medium transition-colors hover:bg-muted";

  return (
    <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
      <button type="button" onClick={() => window.print()} className={buttonClassName}>
        Download PDF
      </button>
      <button
        type="button"
        onClick={() => copy(pnr, "PNR copied")}
        className={buttonClassName}
      >
        Copy PNR
      </button>
      <button type="button" onClick={share} className={buttonClassName}>
        Share
      </button>
      <Link
        href="/dashboard/passenger"
        className="inline-flex h-10 items-center rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white hover:bg-[#15653D]/90"
      >
        View my bookings
      </Link>
    </div>
  );
}
