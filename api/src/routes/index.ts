import { Router } from "express";
import { healthRouter } from "../modules/health/health.route.js";
import { stationRouter } from "./../modules/station/station.routes.js";
import { trainRouter } from "./../modules/train/train.routes.js";
import { paymentRouter } from "../modules/payment/payment.routes.js";
import { bookingRouter } from "../modules/booking/booking.routes.js";
import { adminRouter } from "../modules/admin/admin.routes.js";


import { chatRouter } from "../modules/chat/chat.route.js";

export const routes = Router();

routes.use("/health", healthRouter);
routes.use("/stations", stationRouter);
routes.use("/trains", trainRouter);
routes.use("/payment", paymentRouter);
routes.use("/bookings", bookingRouter);
routes.use("/admin", adminRouter);
routes.use("/chat", chatRouter);
