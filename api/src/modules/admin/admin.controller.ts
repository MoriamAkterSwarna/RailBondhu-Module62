import type { Request, Response } from "express";
import type { Filter } from "mongodb";
import type { BookingDoc, BookingStatus } from "../booking/booking.model.js";
import { getPagination } from "../../utils/pagination.js";
import { adminService } from "./admin.service.js";

const BOOKING_STATUSES: BookingStatus[] = [
  "PENDING_PAYMENT",
  "CONFIRMED",
  "FAILED",
  "CANCELLED",
];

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

const bookings = async (req: Request, res: Response) => {
  const pagination = getPagination(req.query);
  const status = field(req.query.status);
  const search = field(req.query.search).toUpperCase();

  const filter: Filter<BookingDoc> = {};
  if (BOOKING_STATUSES.includes(status as BookingStatus)) {
    filter.status = status as BookingStatus;
  }
  if (search) {
    filter.pnr = search;
  }

  return res.json(await adminService.listBookings(filter, pagination));
};

export const adminController = { trains, updateStatus, stats, bookings };
