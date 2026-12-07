import type { Metadata } from "next";
import { ReviewPayment } from "@/components/booking/ReviewPayment";

export const metadata: Metadata = {
  title: "Review and pay | RailBondhu",
};

export default function PaymentPage() {
  return <ReviewPayment />;
}
