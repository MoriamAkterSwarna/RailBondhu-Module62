import { authApi } from "@/lib/api";
import type { TripBooking } from "@/types/booking";
import type { MonthlyDashboardStat } from "@/types/dashboard";
import type { Train } from "@/types/train";

export type OperatorStats = {
  totalTrains: number;
  pendingTrains: number;
  publishedTrains: number;
  rejectedTrains: number;
  totalBookings: number;
  confirmedBookings: number;
  totalPassengers: number;
  revenue: number;
  monthly: MonthlyDashboardStat[];
};

export const fetchOperatorTrains = () => authApi<Train[]>("/trains");

export const fetchOperatorStats = () => authApi<OperatorStats>("/trains/stats");

export const fetchOperatorBookings = () =>
  authApi<TripBooking[]>("/trains/bookings");

export const cancelOperatorBooking = (pnr: string) =>
  authApi<TripBooking>(`/trains/bookings/${encodeURIComponent(pnr)}/cancel`, {
    method: "PATCH",
  });
