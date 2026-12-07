import type { ObjectId } from "mongodb";
import { db } from "../../config/db.js";
import type { TrainClassCode } from "../train/train.model.js";

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "FAILED"
  | "CANCELLED";

export type Gender = "Male" | "Female" | "Other";

export type Passenger = {
  name: string;
  age: number;
  gender: Gender;
  berthPreference: string;
};

export type StationRef = {
  code: string;
  city: string;
  name: string;
};

export type SearchClass = {
  code: TrainClassCode;
  label: string;
  fare: number;
  seats: number;
  available: number;
};

export type TrainSearchResult = {
  id: string;
  name: string;
  number: string;
  from: StationRef;
  to: StationRef;
  departureTime: string;
  arrivalTime: string;
  status: "pending" | "published" | "rejected";
  classes: SearchClass[];
};

export type SeatInfo = {
  number: number;
  coach: string;
  berth: string;
  booked: boolean;
};

export type SeatMapResult = {
  train: {
    id: string;
    name: string;
    number: string;
    from: StationRef;
    to: StationRef;
    departureTime: string;
    arrivalTime: string;
  };
  date: string;
  classes: SearchClass[];
  classCode: TrainClassCode;
  className: string;
  seats: SeatInfo[];
};

export interface BookingDoc {
  _id: ObjectId;
  pnr: string;
  transactionId: string;
  trainId: ObjectId;
  trainName: string;
  trainNumber: string;
  from: StationRef;
  to: StationRef;
  date: string;
  departureTime: string;
  arrivalTime: string;
  classCode: TrainClassCode;
  className: string;
  coach: string;
  seats: number[];
  passengers: Passenger[];
  contact: { phone: string; email: string };
  farePerSeat: number;
  serviceCharge: number;
  total: number;
  status: BookingStatus;
  valId?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type TripBooking = Pick<
  BookingDoc,
  | "pnr"
  | "trainName"
  | "trainNumber"
  | "from"
  | "to"
  | "date"
  | "departureTime"
  | "arrivalTime"
  | "className"
  | "coach"
  | "seats"
  | "passengers"
  | "total"
  | "status"
>;

export const Booking = db.collection<BookingDoc>("bookings");
