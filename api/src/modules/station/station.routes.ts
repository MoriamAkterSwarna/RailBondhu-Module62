import { Router } from "express";
import { requireRole, verifyToken } from "../../middlewares/auth.js";
import { stationController } from "./station.controller.js";

export const stationRouter = Router();

const adminOnly = [verifyToken, requireRole("admin")];

stationRouter.get("/", stationController.list); // public
stationRouter.post("/", ...adminOnly, stationController.create);
stationRouter.put("/:code", ...adminOnly, stationController.update);
stationRouter.delete("/:code", ...adminOnly, stationController.remove);
