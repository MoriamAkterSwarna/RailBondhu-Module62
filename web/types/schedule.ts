import type { StationRef } from "@/types/booking";
import type { SeatClassCode } from "@/types/train";

export type ScheduleTrain = {
  id: string;
  name: string;
  number: string;
  from: StationRef;
  to: StationRef;
  departureTime: string;
  arrivalTime: string;
  seats: number;
  minFare: number;
  status: "pending" | "published" | "rejected";
};

export type ScheduleClass = {
  code: SeatClassCode;
  label: string;
  fare: number;
  seats: number;
};
