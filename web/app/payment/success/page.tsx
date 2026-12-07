import type { Metadata } from "next";
import { PaymentResult, readTranId } from "@/components/payment/PaymentResult";

export const metadata: Metadata = {
  title: "Payment successful | RailBondhu",
};

export default async function PaymentSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ tran_id?: string | string[] }>;
}) {
  const { tran_id } = await searchParams;
  return <PaymentResult state="success" tranId={readTranId(tran_id)} />;
}
