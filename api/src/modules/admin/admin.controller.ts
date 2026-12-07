import type { Request, Response } from "express";
import { adminService } from "./admin.service.js";

const field = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const trains = async (_req: Request, res: Response) => {
  return res.json(await adminService.listTrains());
};

const updateStatus = async (
  req: Request<{ id: string }>,
  res: Response,
) => {
  const status = field(req.body?.status);
  if (!["pending", "published", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Invalid train status" });
  }
  const train = await adminService.updateTrainStatus(
    req.params.id,
    status as "pending" | "published" | "rejected",
  );
  if (!train) {
    return res.status(404).json({ message: "Train not found" });
  }
  return res.json(train);
};

const stats = async (_req: Request, res: Response) => {
  return res.json(await adminService.getStats());
};

const bookings = async (_req: Request, res: Response) => {
  return res.json(await adminService.listBookings());
};

export const adminController = { trains, updateStatus, stats, bookings };
