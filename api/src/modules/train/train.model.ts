import type { ObjectId } from "mongodb";
import { db } from "../../config/db.js";

export const SEAT_CLASSES = {
  S_CHAIR: "Shovan Chair",
  SNIGDHA: "Snigdha",
  AC_S: "AC Seat",
  AC_B: "AC Berth",
} as const;

export type TrainClassCode = keyof typeof SEAT_CLASSES;

export type TrainClass = {
  code: TrainClassCode;
  fare: number;
  seats: number;
};

export interface TrainDoc {
  _id: ObjectId;
  name: string;
  number: string;
  fromStationId: ObjectId;
  toStationId: ObjectId;
  departureTime: string;
  arrivalTime: string;
  classes: TrainClass[];
  operatorId: string;
  status: "pending" | "published" | "rejected";
  createdAt: Date;
  updatedAt: Date;
}

export type OperatorStats = {
  totalTrains: number;
  pendingTrains: number;
  publishedTrains: number;
  rejectedTrains: number;
  totalBookings: number;
  confirmedBookings: number;
  totalPassengers: number;
  revenue: number;
  monthly: {
    month: string;
    bookings: number;
    confirmedBookings: number;
    passengers: number;
    revenue: number;
  }[];
};

export const Train = db.collection<TrainDoc>("trains");

export type ScheduleStation = {
  code: string;
  city: string;
  name: string;
};

export type ScheduleTrain = {
  id: string;
  name: string;
  number: string;
  from: ScheduleStation;
  to: ScheduleStation;
  departureTime: string;
  arrivalTime: string;
  seats: number;
  minFare: number;
  status: TrainDoc["status"];
};
