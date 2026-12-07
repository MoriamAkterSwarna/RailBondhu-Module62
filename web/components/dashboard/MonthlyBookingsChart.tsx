import type { MonthlyDashboardStat } from "@/types/dashboard";

export function MonthlyBookingsChart({
  data,
  title = "Booking activity",
}: {
  data: MonthlyDashboardStat[];
  title?: string;
}) {
  const maximum = Math.max(1, ...data.map((item) => item.bookings));
  const accessibleSummary = data
    .map((item) => `${item.month}: ${item.bookings} bookings`)
    .join(", ");

  return (
    <section
      aria-labelledby="monthly-bookings-heading"
      className="rounded-xl border border-border bg-card p-5 shadow-sm"
    >
      <div>
        <h2
          id="monthly-bookings-heading"
          className="text-base font-semibold text-foreground"
        >
          {title}
        </h2>
        <p className="mt-1 text-xs text-muted-foreground">
          Booking volume over the last six months
        </p>
      </div>

      <div
        role="img"
        aria-label={accessibleSummary}
        className="mt-6 grid h-40 grid-cols-6 items-end gap-3"
      >
        {data.map((item) => {
          const label = new Date(`${item.month}-01T00:00:00.000Z`)
            .toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
          const height =
            item.bookings === 0
              ? 0
              : Math.max(5, (item.bookings / maximum) * 100);

          return (
            <div
              key={item.month}
              className="flex h-full min-w-0 flex-col items-center justify-end gap-2"
              title={`${item.bookings} bookings`}
            >
              <span className="text-[10px] font-medium text-muted-foreground">
                {item.bookings}
              </span>
              <div className="flex h-28 w-full items-end rounded-t-md bg-[#15653D]/5">
                <div
                  className="w-full rounded-t-md bg-[#15653D] transition-[height]"
                  style={{ height: `${height}%` }}
                />
              </div>
              <span className="text-[10px] text-muted-foreground">{label}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
