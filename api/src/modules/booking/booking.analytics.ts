import type { Filter } from "mongodb";
import { Booking, type BookingDoc } from "./booking.model.js";

type BookingAnalyticsResult = {
  totalBookings: number;
  confirmedBookings: number;
  pendingBookings: number;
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

const createMonthRange = () => {
  const firstMonth = new Date();
  firstMonth.setUTCDate(1);
  firstMonth.setUTCHours(0, 0, 0, 0);
  firstMonth.setUTCMonth(firstMonth.getUTCMonth() - 5);

  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(firstMonth);
    date.setUTCMonth(date.getUTCMonth() + index);
    return date.toISOString().slice(0, 7);
  });
};

export const getBookingAnalytics = async (
  filter: Filter<BookingDoc> = {},
): Promise<BookingAnalyticsResult> => {
  const months = createMonthRange();
  const monthStart = new Date(`${months[0]}-01T00:00:00.000Z`);
  const [analytics] = await Booking.aggregate<{
    overview: Omit<BookingAnalyticsResult, "monthly">[];
    monthly: {
      _id: string;
      bookings: number;
      confirmedBookings: number;
      passengers: number;
      revenue: number;
    }[];
  }>([
    { $match: filter },
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              confirmedBookings: {
                $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0] },
              },
              pendingBookings: {
                $sum: {
                  $cond: [{ $eq: ["$status", "PENDING_PAYMENT"] }, 1, 0],
                },
              },
              totalPassengers: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "CONFIRMED"] },
                    { $size: { $ifNull: ["$passengers", []] } },
                    0,
                  ],
                },
              },
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "CONFIRMED"] }, "$total", 0],
                },
              },
            },
          },
        ],
        monthly: [
          { $match: { createdAt: { $gte: monthStart } } },
          {
            $group: {
              _id: {
                $dateToString: { format: "%Y-%m", date: "$createdAt" },
              },
              bookings: { $sum: 1 },
              confirmedBookings: {
                $sum: { $cond: [{ $eq: ["$status", "CONFIRMED"] }, 1, 0] },
              },
              passengers: {
                $sum: {
                  $cond: [
                    { $eq: ["$status", "CONFIRMED"] },
                    { $size: { $ifNull: ["$passengers", []] } },
                    0,
                  ],
                },
              },
              revenue: {
                $sum: {
                  $cond: [{ $eq: ["$status", "CONFIRMED"] }, "$total", 0],
                },
              },
            },
          },
        ],
      },
    },
  ]).toArray();
  const overview = analytics?.overview[0];
  const monthlyByMonth = new Map(
    (analytics?.monthly ?? []).map((item) => [item._id, item]),
  );

  return {
    totalBookings: overview?.totalBookings ?? 0,
    confirmedBookings: overview?.confirmedBookings ?? 0,
    pendingBookings: overview?.pendingBookings ?? 0,
    totalPassengers: overview?.totalPassengers ?? 0,
    revenue: overview?.revenue ?? 0,
    monthly: months.map((month) => {
      const item = monthlyByMonth.get(month);
      return {
        month,
        bookings: item?.bookings ?? 0,
        confirmedBookings: item?.confirmedBookings ?? 0,
        passengers: item?.passengers ?? 0,
        revenue: item?.revenue ?? 0,
      };
    }),
  };
};
