import type { Metadata } from "next";
import { PaymentResult, readTranId } from "@/components/payment/PaymentResult";

export const metadata: Metadata = {
  title: "Payment cancelled | RailBondhu",
};

export default async function PaymentCancelPage({
  searchParams,
}: {
  searchParams: Promise<{ tran_id?: string | string[] }>;
}) {
  const { tran_id } = await searchParams;
  return <PaymentResult state="cancel" tranId={readTranId(tran_id)} />;
}
