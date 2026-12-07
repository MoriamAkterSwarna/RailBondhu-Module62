"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { initiatePayment, type CustomerInfo } from "@/lib/api";

type CheckoutButtonProps = {
  amount: number;
  customerInfo: CustomerInfo;
  disabled?: boolean;
};

export function CheckoutButton({
  amount,
  customerInfo,
  disabled = false,
}: CheckoutButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handlePayment() {
    setLoading(true);
    try {
      const data = await initiatePayment(amount, customerInfo);
      if (!data?.url) {
        throw new Error("Payment initialization failed. Please try again.");
      }
      window.location.replace(data.url);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  }

  return (
    <Button
      type="button"
      onClick={handlePayment}
      disabled={disabled || loading}
      className="h-11 gap-2 rounded-lg bg-[#15653D] px-6 text-sm font-semibold text-white hover:bg-[#15653D]/90"
    >
      {loading ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden />
      ) : null}
      {loading ? "Processing..." : "Pay now"}
    </Button>
  );
}
