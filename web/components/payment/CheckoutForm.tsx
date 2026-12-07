"use client";

import { useState, type FormEvent } from "react";
import { Lock } from "lucide-react";
import { CheckoutButton } from "./CheckoutButton";

const inputClassName =
  "h-11 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20";

export function CheckoutForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("695");

  const amountValue = Number(amount);
  const isValid =
    Boolean(name.trim() && email.trim() && phone.trim()) &&
    Number.isFinite(amountValue) &&
    amountValue > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 space-y-5 rounded-xl border border-border bg-card p-6 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.2)] sm:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="cus-name" className="text-sm font-medium">
            Full name
          </label>
          <input
            id="cus-name"
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Abdul Karim"
            required
            className={inputClassName}
          />
        </div>
        <div className="space-y-2">
          <label htmlFor="cus-phone" className="text-sm font-medium">
            Phone number
          </label>
          <input
            id="cus-phone"
            name="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="01711111111"
            required
            className={inputClassName}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="cus-email" className="text-sm font-medium">
            Email address
          </label>
          <input
            id="cus-email"
            name="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            className={inputClassName}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <label htmlFor="cus-amount" className="text-sm font-medium">
            Amount (BDT)
          </label>
          <input
            id="cus-amount"
            name="amount"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
            className={inputClassName}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="size-4" aria-hidden />
          Secured by SSLCommerz
        </p>
        <CheckoutButton
          amount={amountValue}
          customerInfo={{ name, email, phone }}
          disabled={!isValid}
        />
      </div>
    </form>
  );
}
