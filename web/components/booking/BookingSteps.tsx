const STEPS = ["Seats", "Passengers", "Payment", "Ticket"] as const;

export function BookingSteps({ current }: { current: 1 | 2 | 3 | 4 }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-card px-4 py-3 sm:px-6">
      {STEPS.map((label, index) => {
        const step = index + 1;
        const done = step < current;
        const active = step === current;
        return (
          <div key={label} className="flex items-center gap-2">
            <span
              className={`flex size-5 items-center justify-center rounded-full text-[11px] font-semibold ${
                done || active
                  ? "bg-[#15653D] text-white"
                  : "border border-border text-muted-foreground"
              }`}
            >
              {done ? "✓" : step}
            </span>
            <span
              className={`text-xs ${
                active
                  ? "font-semibold text-foreground"
                  : "text-muted-foreground"
              }`}
            >
              {label}
            </span>
            {step < STEPS.length ? (
              <span className="ml-1 h-px w-6 bg-border sm:w-10" aria-hidden />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
