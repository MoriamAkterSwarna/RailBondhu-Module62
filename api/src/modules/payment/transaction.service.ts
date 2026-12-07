import { ObjectId } from "mongodb";
import { Booking } from "../booking/booking.model.js";
import type { StationRef } from "../booking/booking.model.js";
import { Train } from "../train/train.model.js";
import { Payment, type PaymentRecord } from "./payment.model.js";

type TransactionBooking = {
  transactionId: string;
  pnr: string;
  trainName: string;
  trainNumber: string;
  from: StationRef;
  to: StationRef;
  date: string;
};

export type Transaction = {
  transactionId: string;
  amount: number;
  currency: string;
  status: PaymentRecord["status"];
  customerDetails: PaymentRecord["customerDetails"];
  cardType?: string;
  bankTranId?: string;
  createdAt: string;
  updatedAt?: string;
  booking?: Omit<TransactionBooking, "transactionId">;
};

const toTransactions = async (payments: PaymentRecord[]) => {
  if (payments.length === 0) return [];
  const bookings = await Booking.find({
    transactionId: { $in: payments.map((payment) => payment.transactionId) },
  })
    .project<TransactionBooking>({
      _id: 0,
      transactionId: 1,
      pnr: 1,
      trainName: 1,
      trainNumber: 1,
      from: 1,
      to: 1,
      date: 1,
    })
    .toArray();
  const bookingsByTransaction = new Map(
    bookings.map((booking) => [booking.transactionId, booking]),
  );

  return payments.map((payment) => {
    const { transactionId, amount, currency, status, customerDetails } =
      payment;
    const booking = bookingsByTransaction.get(transactionId);
    return {
      transactionId,
      amount,
      currency,
      status,
      customerDetails,
      ...(payment.cardType ? { cardType: payment.cardType } : {}),
      ...(payment.bankTranId ? { bankTranId: payment.bankTranId } : {}),
      createdAt: payment.createdAt.toISOString(),
      ...(payment.updatedAt
        ? { updatedAt: payment.updatedAt.toISOString() }
        : {}),
      ...(booking
        ? {
            booking: {
              pnr: booking.pnr,
              trainName: booking.trainName,
              trainNumber: booking.trainNumber,
              from: booking.from,
              to: booking.to,
              date: booking.date,
            },
          }
        : {}),
    };
  });
};

const listAll = async () => {
  const payments = await Payment.find().sort({ createdAt: -1 }).toArray();
  return toTransactions(payments);
};

const listForPassenger = async (email: string) => {
  const payments = await Payment.find({
    "customerDetails.email": email,
  })
    .sort({ createdAt: -1 })
    .toArray();
  return toTransactions(payments);
};

const listForOperator = async (operatorId: string) => {
  const trains = await Train.find({ operatorId })
    .project<{ _id: ObjectId }>({ _id: 1 })
    .toArray();
  if (trains.length === 0) return [];

  const bookings = await Booking.find({
    trainId: { $in: trains.map((train) => train._id) },
  })
    .project<{ transactionId: string }>({ _id: 0, transactionId: 1 })
    .toArray();
  if (bookings.length === 0) return [];

  const payments = await Payment.find({
    transactionId: { $in: bookings.map((booking) => booking.transactionId) },
  })
    .sort({ createdAt: -1 })
    .toArray();
  return toTransactions(payments);
};

export const transactionService = {
  listAll,
  listForPassenger,
  listForOperator,
};
