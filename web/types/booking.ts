import type { SeatClassCode } from "@/types/train";

export type StationRef = {
  code: string;
  city: string;
  name: string;
};

export type Gender = "Male" | "Female" | "Other";

export type Passenger = {
  name: string;
  age: number;
  gender: Gender;
  berthPreference: string;
};

export type SearchClass = {
  code: SeatClassCode;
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
  classCode: SeatClassCode;
  className: string;
  seats: SeatInfo[];
};

export type BookingStatus =
  | "PENDING_PAYMENT"
  | "CONFIRMED"
  | "FAILED"
  | "CANCELLED";

export type Booking = {
  pnr: string;
  trainName: string;
  trainNumber: string;
  from: StationRef;
  to: StationRef;
  date: string;
  departureTime: string;
  arrivalTime: string;
  classCode: SeatClassCode;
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
  createdAt: string;
  updatedAt: string;
};

export type TripBooking = Pick<
  Booking,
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

export type BookingDraft = {
  trainId: string;
  trainName: string;
  trainNumber: string;
  from: StationRef;
  to: StationRef;
  date: string;
  departureTime: string;
  arrivalTime: string;
  classCode: SeatClassCode;
  className: string;
  fare: number;
  coach: string;
  seats: number[];
  passengers: Passenger[];
  contact: { phone: string; email: string };
};
