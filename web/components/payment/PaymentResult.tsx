import Link from "next/link";
import { CircleCheck, CircleSlash, CircleX } from "lucide-react";

type PaymentResultProps = {
  state: "success" | "fail" | "cancel";
  tranId?: string;
};

export const readTranId = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const details = {
  success: {
    title: "Payment successful",
    description: "Your payment has been verified. Your seat is confirmed.",
    icon: CircleCheck,
    className: "bg-[#15653D]/10 text-[#15653D]",
  },
  fail: {
    title: "Payment failed",
    description:
      "The payment could not be completed. No amount has been charged.",
    icon: CircleX,
    className: "bg-destructive/10 text-destructive",
  },
  cancel: {
    title: "Payment cancelled",
    description: "You cancelled the payment before completing it.",
    icon: CircleSlash,
    className: "bg-muted text-muted-foreground",
  },
} as const;

export function PaymentResult({ state, tranId }: PaymentResultProps) {
  const { title, description, icon: Icon, className } = details[state];

  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-16 sm:px-6">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8 text-center shadow-[0_18px_50px_-24px_rgba(0,0,0,0.2)]">
        <span
          className={`mx-auto flex size-14 items-center justify-center rounded-full ${className}`}
        >
          <Icon className="size-7" aria-hidden />
        </span>
        <h1 className="mt-6 text-2xl font-semibold tracking-tight text-foreground">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
        {tranId ? (
          <p className="mt-6 rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground">
            Transaction ID:{" "}
            <span className="font-mono text-foreground">{tranId}</span>
          </p>
        ) : null}
        <Link
          href="/checkout"
          className="mt-8 inline-flex text-sm font-semibold text-[#15653D] transition-colors hover:text-[#15653D]/80"
        >
          Make another payment →
        </Link>
      </div>
    </main>
  );
}
