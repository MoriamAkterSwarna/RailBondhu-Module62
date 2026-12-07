import { db } from "../../config/db.js";

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "CANCELLED";

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
}

export interface PaymentRecord {
  transactionId: string;
  val_id?: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  customerDetails: CustomerDetails;
  cardType?: string;
  bankTranId?: string;
  createdAt: Date;
  updatedAt?: Date;
}

export const Payment = db.collection<PaymentRecord>("payments");
