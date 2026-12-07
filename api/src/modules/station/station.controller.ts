import type { Request, Response } from "express";
import { stationService } from "./station.service.js";

const getCode = (req: Request): string => String(req.params.code ?? "");

const list = async (req: Request, res: Response) => {
  const raw = req.query.search ?? req.query.q;
  const search = typeof raw === "string" ? raw : undefined;
  const stations = await stationService.listStationsService(search);
  return res.json(stations);
};

const create = async (req: Request, res: Response) => {
  const { name, city, code } = req.body ?? {};
  const station = await stationService.createStationService({ name, city, code });
  return res.status(201).json(station);
};

const update = async (req: Request, res: Response) => {
  const { name, city, code } = req.body ?? {};
  const station = await stationService.updateStationService(getCode(req), {
    name,
    city,
    code,
  });
  if (!station) return res.status(404).json({ message: "Station not found" });
  return res.json(station);
};

const remove = async (req: Request, res: Response) => {
  const deleted = await stationService.removeStationService(getCode(req));
  if (!deleted) return res.status(404).json({ message: "Station not found" });
  return res.status(204).send();
};

export const stationController = {
  list,
  create,
  update,
  remove,
};
