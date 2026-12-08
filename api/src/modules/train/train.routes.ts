import { Router } from "express";
import { requireRole, verifyToken } from "../../middlewares/auth.js";
import { trainController } from "./train.controller.js";

export const trainRouter = Router();

const operatorOnly = [verifyToken, requireRole("operator")];

trainRouter.get("/", ...operatorOnly, trainController.listByOperator);
trainRouter.get("/schedule", trainController.schedule); // public
trainRouter.get("/stats", ...operatorOnly, trainController.statsByOperator);
trainRouter.get("/bookings", ...operatorOnly, trainController.bookingsByOperator);
trainRouter.patch(
  "/bookings/:pnr/cancel",
  ...operatorOnly,
  trainController.cancelBooking,
);
trainRouter.get("/:id", trainController.getOne); // public
trainRouter.post("/", ...operatorOnly, trainController.create);
