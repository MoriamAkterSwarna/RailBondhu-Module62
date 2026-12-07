import { api } from "@/lib/api";
import type { TripBooking } from "@/types/booking";
import type { MonthlyDashboardStat } from "@/types/dashboard";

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

export const fetchOperatorStats = (operatorId: string) =>
  api<OperatorStats>(
    `/trains/stats?operatorId=${encodeURIComponent(operatorId)}`,
  );

export const fetchOperatorBookings = (operatorId: string) =>
  api<TripBooking[]>(
    `/trains/bookings?operatorId=${encodeURIComponent(operatorId)}`,
  );
