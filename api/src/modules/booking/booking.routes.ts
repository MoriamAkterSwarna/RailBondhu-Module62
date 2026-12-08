import { Router } from "express";
import { verifyToken } from "../../middlewares/auth.js";
import { bookingController } from "./booking.controller.js";

export const bookingRouter = Router();

bookingRouter.get("/search", bookingController.search);
bookingRouter.get("/seats", bookingController.seats);
bookingRouter.get("/", verifyToken, bookingController.list);
bookingRouter.post("/", bookingController.create);
bookingRouter.get("/:pnr", bookingController.getByPnr);
