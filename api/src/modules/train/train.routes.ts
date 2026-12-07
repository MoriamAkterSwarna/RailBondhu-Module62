import { Router } from "express";
import { trainController } from "./train.controller.js";

export const trainRouter = Router();

trainRouter.get("/", trainController.listByOperator);
trainRouter.get("/schedule", trainController.schedule);
trainRouter.get("/stats", trainController.statsByOperator);
trainRouter.get("/bookings", trainController.bookingsByOperator);
trainRouter.get("/:id", trainController.getOne);
trainRouter.post("/", trainController.create);
