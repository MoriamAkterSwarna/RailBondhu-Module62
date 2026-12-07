import type { Request, Response } from "express";
import { SEAT_CLASSES } from "../train/train.model.js";
import type { TrainClassCode } from "../train/train.model.js";
import { bookingService } from "./booking.service.js";
import type { Gender, Passenger } from "./booking.model.js";

const field = (value: unknown) =>
  typeof value === "string" ? value.trim() : "";

const parsePassengers = (value: unknown): Passenger[] | null => {
  if (!Array.isArray(value)) return null;
  const passengers: Passenger[] = [];
  for (const item of value) {
    if (typeof item !== "object" || item === null) return null;
    const record = item as Record<string, unknown>;
    const name = field(record.name);
    const age = Number(record.age);
    const gender = field(record.gender);
    if (!name || !Number.isInteger(age) || age < 1 || age > 120) return null;
    if (!["Male", "Female", "Other"].includes(gender)) return null;
    passengers.push({
      name,
      age,
      gender: gender as Gender,
      berthPreference: field(record.berthPreference),
    });
  }
  return passengers;
};

const search = async (req: Request, res: Response) => {
  const from = field(req.query.from);
  const to = field(req.query.to);
  const date = field(req.query.date);
  if (!from || !to || !date) {
    return res
      .status(400)
      .json({ message: "from, to and date are required" });
  }

  try {
    return res.json(await bookingService.searchTrains(from, to, date));
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error ? error.message : "Search failed",
    });
  }
};

const seats = async (req: Request, res: Response) => {
  const trainId = field(req.query.trainId);
  const date = field(req.query.date);
  const classCode = field(req.query.classCode);
  if (!trainId || !date || !(classCode in SEAT_CLASSES)) {
    return res
      .status(400)
      .json({ message: "Valid trainId, date and classCode are required" });
  }

  try {
    return res.json(
      await bookingService.getSeatMap(trainId, date, classCode as TrainClassCode),
    );
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error ? error.message : "Could not load seats",
    });
  }
};

const create = async (req: Request, res: Response) => {
  const { trainId, date, classCode, seats: seatValues, passengers, contact } =
    req.body ?? {};
  const classValue = field(classCode);

  if (
    !field(trainId) ||
    !field(date) ||
    !(classValue in SEAT_CLASSES) ||
    !Array.isArray(seatValues) ||
    seatValues.length === 0
  ) {
    return res.status(400).json({ message: "Invalid booking details" });
  }

  const parsedPassengers = parsePassengers(passengers);
  if (!parsedPassengers) {
    return res.status(400).json({ message: "Invalid passenger details" });
  }

  const contactRecord =
    typeof contact === "object" && contact !== null
      ? (contact as Record<string, unknown>)
      : {};
  const phone = field(contactRecord.phone);
  const email = field(contactRecord.email);
  if (!phone || !email) {
    return res.status(400).json({ message: "Contact phone and email are required" });
  }

  try {
    const booking = await bookingService.createBooking({
      trainId: field(trainId),
      date: field(date),
      classCode: classValue as TrainClassCode,
      seats: seatValues.map(Number),
      passengers: parsedPassengers,
      contact: { phone, email },
    });
    return res.status(201).json({
      pnr: booking.pnr,
      transactionId: booking.transactionId,
      amount: booking.total,
      booking,
    });
  } catch (error) {
    return res.status(400).json({
      message: error instanceof Error ? error.message : "Booking failed",
    });
  }
};

const getByPnr = async (req: Request<{ pnr: string }>, res: Response) => {
  const booking = await bookingService.findBookingByPnr(
    String(req.params.pnr ?? "").toUpperCase(),
  );
  if (!booking) {
    return res.status(404).json({ message: "Booking not found" });
  }
  return res.json(booking);
};

const list = async (req: Request, res: Response) => {
  const email = field(req.query.email);
  if (!email) {
    return res.status(400).json({ message: "email is required" });
  }
  return res.json(await bookingService.listBookings(email));
};

export const bookingController = {
  search,
  seats,
  create,
  getByPnr,
  list,
};
