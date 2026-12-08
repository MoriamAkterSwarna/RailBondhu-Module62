import { authApi } from "@/lib/api";
import type { Booking, StationRef } from "@/types/booking";
import type { MonthlyDashboardStat } from "@/types/dashboard";
import type { Paginated } from "@/types/pagination";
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

export type AdminBookingQuery = {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
};

export const fetchAdminTrains = () => authApi<AdminTrain[]>("/admin/trains");

export const setTrainStatus = (id: string, status: TrainStatus) =>
  authApi<AdminTrain>(`/admin/trains/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });

export const fetchAdminStats = () => authApi<AdminStats>("/admin/stats");

export const fetchAdminBookings = ({
  page = 1,
  limit = 10,
  status,
  search,
}: AdminBookingQuery = {}) => {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  return authApi<Paginated<Booking>>(`/admin/bookings?${params}`);
};
