import { Router } from "express";
import { requireRole, verifyToken } from "../../middlewares/auth.js";
import { paymentController } from "./payment.controller.js";

export const paymentRouter = Router();

// Public routes for frontend payment initiation & SSLCommerz callbacks
paymentRouter.post("/init", paymentController.init);
paymentRouter.post("/success", paymentController.success);
paymentRouter.post("/fail", paymentController.fail);
paymentRouter.post("/cancel", paymentController.cancel);
paymentRouter.post("/ipn", paymentController.ipn);

// Protected transaction history routes by role
paymentRouter.get(
  "/transactions",
  verifyToken,
  requireRole("admin"),
  paymentController.listTransactions,
);
paymentRouter.get(
  "/transactions/passenger",
  verifyToken,
  paymentController.listPassengerTransactions,
);
paymentRouter.get(
  "/transactions/operator",
  verifyToken,
  requireRole("operator"),
  paymentController.listOperatorTransactions,
);
