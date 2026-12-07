import { Router } from "express";
import { paymentController } from "./payment.controller.js";

export const paymentRouter = Router();

paymentRouter.post("/init", paymentController.init);
paymentRouter.post("/success", paymentController.success);
paymentRouter.post("/fail", paymentController.fail);
paymentRouter.post("/cancel", paymentController.cancel);
paymentRouter.post("/ipn", paymentController.ipn);
paymentRouter.get("/transactions", paymentController.listTransactions);
paymentRouter.get(
  "/transactions/passenger",
  paymentController.listPassengerTransactions,
);
paymentRouter.get(
  "/transactions/operator",
  paymentController.listOperatorTransactions,
);
