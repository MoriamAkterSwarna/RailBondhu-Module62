import { Router } from "express";
import { adminController } from "./admin.controller.js";

export const adminRouter = Router();

adminRouter.get("/trains", adminController.trains);
adminRouter.patch("/trains/:id/status", adminController.updateStatus);
adminRouter.get("/stats", adminController.stats);
adminRouter.get("/bookings", adminController.bookings);
