import type { StationRef } from "../booking/booking.model.js";
import type { TrainClassCode } from "../train/train.model.js";

export type AdminTrainClass = {
  code: TrainClassCode;
  label: string;
  fare: number;
  seats: number;
};

export type AdminTrain = {
  id: string;
  name: string;
  number: string;
  status: "pending" | "published" | "rejected";
  operator: { id: string; name: string; email: string };
  from: StationRef;
  to: StationRef;
  departureTime: string;
  arrivalTime: string;
  classes: AdminTrainClass[];
  createdAt: string;
  updatedAt: string;
};

export type AdminStats = {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
  totalPassengers: number;
  pendingTrains: number;
  publishedTrains: number;
  rejectedTrains: number;
  totalTrains: number;
  registeredUsers: number;
  totalStations: number;
  revenue: number;
  monthly: {
    month: string;
    bookings: number;
    confirmedBookings: number;
    passengers: number;
    revenue: number;
  }[];
};
