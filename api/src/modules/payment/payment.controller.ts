/// <reference path="../../types/sslcommerz-lts.d.ts" />
import type { Request, Response } from "express";
import type { SslCommerzInitData } from "sslcommerz-lts";
import { bookingService } from "../booking/booking.service.js";
import { env } from "../../config/env.js";
import { paymentService } from "./payment.service.js";
import { transactionService } from "./transaction.service.js";

const field = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const redirectTo = (
  res: Response,
  page: "success" | "fail" | "cancel",
  tranId = "",
) => {
  const query = tranId ? `?tran_id=${encodeURIComponent(tranId)}` : "";
  return res.redirect(`${env.WEB_URL}/payment/${page}${query}`);
};

const redirectToTicket = (res: Response, pnr: string) =>
  res.redirect(`${env.WEB_URL}/booking/ticket?pnr=${encodeURIComponent(pnr)}`);

const init = async (req: Request, res: Response) => {
  let totalAmount: number;
  let tran_id: string;
  let cusName: string;
  let cusEmail: string;
  let cusPhone: string;
  let productName = "RailBondhu Ticket";

  const pnr = field(req.body?.pnr).toUpperCase();
  if (pnr) {
    const booking = await bookingService.findBookingByPnr(pnr);
    if (!booking || booking.status !== "PENDING_PAYMENT") {
      return res
        .status(400)
        .json({ message: "Booking is not ready for payment" });
    }
    totalAmount = booking.total;
    tran_id = booking.transactionId;
    cusName = booking.passengers[0]?.name ?? "";
    cusEmail = booking.contact.email;
    cusPhone = booking.contact.phone;
    productName = `RailBondhu ${booking.trainName}`;
  } else {
    totalAmount = Number(req.body?.amount);
    cusName = field(req.body?.name);
    cusEmail = field(req.body?.email);
    cusPhone = field(req.body?.phone);

    if (!Number.isFinite(totalAmount) || totalAmount <= 0) {
      return res.status(400).json({ message: "A valid amount is required" });
    }
    if (!cusName || !cusEmail || !cusPhone) {
      return res
        .status(400)
        .json({ message: "Name, email and phone are required" });
    }
    tran_id = paymentService.generateTranId();
  }

  if (!cusName || !cusEmail || !cusPhone) {
    return res.status(400).json({ message: "Passenger contact is incomplete" });
  }

  try {
    const data: SslCommerzInitData = {
      total_amount: totalAmount,
      currency: "BDT",
      tran_id,
      success_url: `${env.SERVER_URL}/api/payment/success`,
      fail_url: `${env.SERVER_URL}/api/payment/fail`,
      cancel_url: `${env.SERVER_URL}/api/payment/cancel`,
      ipn_url: `${env.SERVER_URL}/api/payment/ipn`,
      shipping_method: "NO",
      product_name: productName,
      product_category: "Transport",
      product_profile: "non-physical-goods",
      cus_name: cusName,
      cus_email: cusEmail,
      cus_add1: "Dhaka",
      cus_city: "Dhaka",
      cus_postcode: "1000",
      cus_country: "Bangladesh",
      cus_phone: cusPhone,
    };

    await paymentService.createPendingTransaction({
      tran_id,
      amount: totalAmount,
      currency: data.currency,
      customer: { name: cusName, email: cusEmail, phone: cusPhone },
    });

    const apiResponse = await paymentService.createPaymentSession(data);
    if (apiResponse?.GatewayPageURL) {
      return res.json({ url: apiResponse.GatewayPageURL, tran_id });
    }

    await paymentService.updateTransactionStatus(tran_id, null, "FAILED");
    await bookingService.markBookingStatus(tran_id, "FAILED");
    return res.status(400).json({
      message: "Failed to create payment session",
      reason: apiResponse?.failedreason,
    });
  } catch (error) {
    return res.status(500).json({
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};

const listTransactions = async (_req: Request, res: Response) =>
  res.json(await transactionService.listAll());

const listPassengerTransactions = async (req: Request, res: Response) => {
  const email = field(req.query.email);
  if (!email) {
    return res.status(400).json({ message: "email is required" });
  }
  return res.json(await transactionService.listForPassenger(email));
};

const listOperatorTransactions = async (req: Request, res: Response) => {
  const operatorId = field(req.query.operatorId);
  if (!operatorId) {
    return res.status(400).json({ message: "operatorId is required" });
  }
  return res.json(await transactionService.listForOperator(operatorId));
};

const success = async (req: Request, res: Response) => {
  const tran_id = field(req.body?.tran_id);
  const val_id = field(req.body?.val_id);

  try {
    const result = await paymentService.verifyPaymentResponse(tran_id, val_id);
    if (!result.valid) {
      return redirectTo(res, "fail", tran_id);
    }

    if (result.order.status !== "PAID") {
      const extra: Partial<{
        cardType: string;
        bankTranId: string;
      }> = {};
      if (result.validation.card_type) {
        extra.cardType = result.validation.card_type;
      }
      if (result.validation.bank_tran_id) {
        extra.bankTranId = result.validation.bank_tran_id;
      }
      await paymentService.updateTransactionStatus(
        tran_id,
        val_id,
        "PAID",
        extra,
      );
    }

    await bookingService.confirmBooking(tran_id, val_id);
    const booking = await bookingService.findBookingByTransactionId(tran_id);
    if (booking) {
      return redirectToTicket(res, booking.pnr);
    }
    return redirectTo(res, "success", tran_id);
  } catch (error) {
    console.error("Payment success handler failed:", error);
    return redirectTo(res, "fail", tran_id);
  }
};

const fail = async (req: Request, res: Response) => {
  const tran_id = field(req.body?.tran_id);

  try {
    if (tran_id) {
      await paymentService.updateTransactionStatus(tran_id, null, "FAILED");
      await bookingService.markBookingStatus(tran_id, "FAILED");
    }
  } catch (error) {
    console.error("Payment fail handler failed:", error);
  }
  return redirectTo(res, "fail", tran_id);
};

const cancel = async (req: Request, res: Response) => {
  const tran_id = field(req.body?.tran_id);

  try {
    if (tran_id) {
      await paymentService.updateTransactionStatus(tran_id, null, "CANCELLED");
      await bookingService.markBookingStatus(tran_id, "CANCELLED");
    }
  } catch (error) {
    console.error("Payment cancel handler failed:", error);
  }
  return redirectTo(res, "cancel", tran_id);
};

const ipn = async (req: Request, res: Response) => {
  const tran_id = field(req.body?.tran_id);
  const val_id = field(req.body?.val_id);

  try {
    if (field(req.body?.status) === "VALID") {
      const result = await paymentService.verifyPaymentResponse(tran_id, val_id);
      if (result.valid) {
        if (result.order.status !== "PAID") {
          await paymentService.updateTransactionStatus(tran_id, val_id, "PAID");
        }
        await bookingService.confirmBooking(tran_id, val_id);
      }
    }
  } catch (error) {
    console.error("IPN handler failed:", error);
  }
  return res.status(200).send("IPN received");
};

export const paymentController = {
  init,
  listTransactions,
  listPassengerTransactions,
  listOperatorTransactions,
  success,
  fail,
  cancel,
  ipn,
};
