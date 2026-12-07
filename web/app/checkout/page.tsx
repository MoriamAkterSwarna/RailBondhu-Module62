import type { Metadata } from "next";
import Link from "next/link";
import { CheckoutForm } from "@/components/payment/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout | RailBondhu",
  description: "Pay for your RailBondhu ticket through SSLCommerz.",
};

export default function CheckoutPage() {
  return (
    <main className="flex flex-1 justify-center bg-background px-4 py-12 sm:px-6 md:py-16">
      <div className="w-full max-w-2xl">
        <Link
          href="/"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Back to home
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          Complete your payment
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted-foreground">
          Enter your details and you will be taken to the secure SSLCommerz
          gateway to choose bKash, Nagad, a card or internet banking.
        </p>
        <CheckoutForm />
      </div>
    </main>
  );
}
