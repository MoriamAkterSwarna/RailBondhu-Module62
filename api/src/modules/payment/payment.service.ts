/// <reference path="../../types/sslcommerz-lts.d.ts" />
import { randomBytes } from "node:crypto";
import SSLCommerzPayment, {
  type SslCommerzInitData,
  type SslCommerzValidationResponse,
} from "sslcommerz-lts";
import { env } from "../../config/env.js";
import {
  Payment,
  type CustomerDetails,
  type PaymentRecord,
  type PaymentStatus,
} from "./payment.model.js";

const sslcz = new SSLCommerzPayment(
  env.STORE_ID,
  env.STORE_PASSWORD,
  env.IS_LIVE,
);

export type VerificationResult =
  | { valid: true; validation: SslCommerzValidationResponse; order: PaymentRecord }
  | { valid: false; reason: string };

let indexPromise: Promise<unknown> | null = null;

const ensurePaymentIndexes = () => {
  indexPromise ??= Payment.createIndex({ transactionId: 1 }, { unique: true });
  return indexPromise;
};

const generateTranId = () =>
  `TRAN_${Date.now()}_${randomBytes(4).toString("hex")}`;

const createPaymentSession = (data: SslCommerzInitData) => sslcz.init(data);

const createPendingTransaction = async ({
  tran_id,
  amount,
  currency,
  customer,
}: {
  tran_id: string;
  amount: number;
  currency: string;
  customer: CustomerDetails;
}) => {
  await ensurePaymentIndexes();
  return Payment.updateOne(
    { transactionId: tran_id },
    {
      $setOnInsert: {
        transactionId: tran_id,
        amount: Number(amount),
        currency,
        customerDetails: customer,
        createdAt: new Date(),
      },
      $set: { status: "PENDING", updatedAt: new Date() },
      $unset: { val_id: "", cardType: "", bankTranId: "" },
    },
    { upsert: true },
  );
};

const getTransaction = (tran_id: string) =>
  Payment.findOne({ transactionId: tran_id });

const updateTransactionStatus = async (
  tran_id: string,
  val_id: string | null,
  status: PaymentStatus,
  extra: Partial<Pick<PaymentRecord, "cardType" | "bankTranId">> = {},
) => {
  const set: Partial<PaymentRecord> = { status, updatedAt: new Date(), ...extra };
  if (val_id) {
    set.val_id = val_id;
  }
  return Payment.updateOne({ transactionId: tran_id }, { $set: set });
};

const verifyPaymentResponse = async (
  tran_id: string,
  val_id: string,
): Promise<VerificationResult> => {
  if (!tran_id || !val_id) {
    return { valid: false, reason: "Missing tran_id or val_id" };
  }

  const validation = await sslcz.validate({ val_id });
  if (!["VALID", "VALIDATED"].includes(validation?.status ?? "")) {
    return {
      valid: false,
      reason: `Unexpected validation status: ${validation?.status ?? "unknown"}`,
    };
  }

  const order = await getTransaction(tran_id);
  if (!order) {
    return { valid: false, reason: "Transaction not found" };
  }

  if (validation.tran_id !== tran_id) {
    return { valid: false, reason: "Transaction ID mismatch" };
  }
  if (Number(validation.currency_amount) !== Number(order.amount)) {
    return { valid: false, reason: "Amount mismatch" };
  }
  if (validation.currency_type !== order.currency) {
    return { valid: false, reason: "Currency mismatch" };
  }

  return { valid: true, validation, order };
};

export const paymentService = {
  ensurePaymentIndexes,
  generateTranId,
  createPaymentSession,
  createPendingTransaction,
  getTransaction,
  updateTransactionStatus,
  verifyPaymentResponse,
};
