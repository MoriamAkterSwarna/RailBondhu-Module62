import type { Request, Response } from "express";
import { ObjectId } from "mongodb";
import { stationService } from "../station/station.service.js";
import { SEAT_CLASSES, type TrainClass } from "./train.model.js";
import { trainService } from "./train.service.js";

const checkClasses = (classes: unknown): string | null => {
  if (!Array.isArray(classes) || classes.length === 0) {
    return "Add at least one class";
  }

  const used = new Set<string>();
  for (const item of classes) {
    if (typeof item !== "object" || item === null || !("code" in item)) {
      return "Unknown class";
    }
    const code = String((item as { code?: unknown }).code);
    if (!(code in SEAT_CLASSES)) {
      return `Unknown class: ${code}`;
    }
    if (used.has(code)) {
      return "Each class can be added once";
    }
    const fare = Number((item as { fare?: unknown }).fare);
    const seats = Number((item as { seats?: unknown }).seats);
    if (!(fare > 0) || !(seats > 0)) {
      return "Fare and seats must be more than 0";
    }
    used.add(code);
  }
  return null;
};

const create = async (req: Request, res: Response) => {
  const {
    name,
    number,
    fromStationId,
    toStationId,
    departureTime,
    arrivalTime,
    classes,
    operatorId,
  } = req.body ?? {};

  

  const fromId = String(fromStationId);
  const toId = String(toStationId);
  

  const classError = checkClasses(classes);
 

  const [from, to] = await Promise.all([
    stationService.getStationById(fromId),
    stationService.getStationById(toId),
  ]);
  

  const train = await trainService.createTrain({
    name: String(name),
    number: String(number),
    fromStationId: fromId,
    toStationId: toId,
    departureTime: String(departureTime),
    arrivalTime: String(arrivalTime),
    classes: (classes as TrainClass[]).map((item) => ({
      code: item.code,
      fare: Number(item.fare),
      seats: Number(item.seats),
    })),
    operatorId: String(operatorId),
  });

  return res.status(201).json(train);
};

const listByOperator = async (req: Request, res: Response) => {
  const { operatorId } = req.query;
  if (typeof operatorId !== "string" || !operatorId) {
    return res.status(400).json({ message: "operatorId is required" });
  }

  const trains = await trainService.getTrainsByOperator(operatorId);
  return res.status(200).json(trains);
};

const statsByOperator = async (req: Request, res: Response) => {
  const { operatorId } = req.query;
  if (typeof operatorId !== "string" || !operatorId) {
    return res.status(400).json({ message: "operatorId is required" });
  }

  return res.json(await trainService.getStatsByOperator(operatorId));
};

const bookingsByOperator = async (req: Request, res: Response) => {
  const { operatorId } = req.query;
  if (typeof operatorId !== "string" || !operatorId) {
    return res.status(400).json({ message: "operatorId is required" });
  }

  return res.json(await trainService.getBookingsByOperator(operatorId));
};

const getOne = async (req: Request<{ id: string }>, res: Response) => {
  const { id } = req.params;
  if (!id || Array.isArray(id) || !ObjectId.isValid(id)) {
    return res.status(400).json({ message: "Invalid train id" });
  }

  const train = await trainService.getTrainById(id);
  if (!train) {
    return res.status(404).json({ message: "Train not found" });
  }
  return res.status(200).json(train);
};

const schedule = async (_req: Request, res: Response) => {
  return res.json(await trainService.listSchedule());
};

export const trainController = {
  create,
  listByOperator,
  statsByOperator,
  bookingsByOperator,
  getOne,
  schedule,
};
