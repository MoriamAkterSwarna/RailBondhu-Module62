import { api } from "@/lib/api";
import type { Booking, StationRef } from "@/types/booking";
import type { MonthlyDashboardStat } from "@/types/dashboard";
import type { SeatClassCode } from "@/types/train";

export type TrainStatus = "pending" | "published" | "rejected";

export type AdminTrainClass = {
  code: SeatClassCode;
  label: string;
  fare: number;
  seats: number;
};

export type AdminTrain = {
  id: string;
  name: string;
  number: string;
  status: TrainStatus;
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
  monthly: MonthlyDashboardStat[];
};

export const fetchAdminTrains = () => api<AdminTrain[]>("/admin/trains");

export const setTrainStatus = (id: string, status: TrainStatus) =>
  api<AdminTrain>(`/admin/trains/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const fetchAdminStats = () => api<AdminStats>("/admin/stats");

export const fetchAdminBookings = () => api<Booking[]>("/admin/bookings");
