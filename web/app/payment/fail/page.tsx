import type { Metadata } from "next";
import { PaymentResult, readTranId } from "@/components/payment/PaymentResult";

export const metadata: Metadata = {
  title: "Payment failed | RailBondhu",
};

export default async function PaymentFailPage({
  searchParams,
}: {
  searchParams: Promise<{ tran_id?: string | string[] }>;
}) {
  const { tran_id } = await searchParams;
  return <PaymentResult state="fail" tranId={readTranId(tran_id)} />;
}
