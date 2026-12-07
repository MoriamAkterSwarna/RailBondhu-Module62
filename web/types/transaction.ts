import type { StationRef } from "@/types/booking";

export type TransactionStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED";

export type Transaction = {
  transactionId: string;
  amount: number;
  currency: string;
  status: TransactionStatus;
  customerDetails: {
    name: string;
    email: string;
    phone: string;
  };
  cardType?: string;
  bankTranId?: string;
  createdAt: string;
  updatedAt?: string;
  booking?: {
    pnr: string;
    trainName: string;
    trainNumber: string;
    from: StationRef;
    to: StationRef;
    date: string;
  };
};
