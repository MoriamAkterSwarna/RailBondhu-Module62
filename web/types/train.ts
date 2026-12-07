export const SEAT_CLASSES = {
  S_CHAIR: "Shovan Chair",
  SNIGDHA: "Snigdha",
  AC_S: "AC Seat",
  AC_B: "AC Berth",
} as const;

export type SeatClassCode = keyof typeof SEAT_CLASSES;

export type TrainClass = {
  code: SeatClassCode;
  fare: number;
  seats: number;
};

export type Train = {
  _id: string;
  name: string;
  number: string;
  fromStationId: string;
  toStationId: string;
  departureTime: string;
  arrivalTime: string;
  classes: TrainClass[];
  operatorId: string;
  status: "pending" | "published" | "rejected";
  createdAt: string;
  updatedAt: string;
};
