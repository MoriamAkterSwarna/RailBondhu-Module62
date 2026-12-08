import { Router } from "express";
import { requireRole, verifyToken } from "../../middlewares/auth.js";
import { adminController } from "./admin.controller.js";

export const adminRouter = Router();

adminRouter.use(verifyToken, requireRole("admin"));

adminRouter.get("/trains", adminController.trains);
adminRouter.patch("/trains/:id/status", adminController.updateStatus);
adminRouter.get("/stats", adminController.stats);
adminRouter.get("/bookings", adminController.bookings);
