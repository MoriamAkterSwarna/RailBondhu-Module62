import { ObjectId, type Filter } from "mongodb";
import { getBookingAnalytics } from "../booking/booking.analytics.js";
import { Booking, type BookingDoc } from "../booking/booking.model.js";
import type { StationRef } from "../booking/booking.model.js";
import { db } from "../../config/db.js";
import { Station } from "../station/station.model.js";
import type { StationInput } from "../station/station.model.js";
import {
  SEAT_CLASSES,
  Train,
  type TrainDoc,
} from "../train/train.model.js";
import { buildMeta, type Pagination } from "../../utils/pagination.js";
import type { AdminStats, AdminTrain } from "./admin.model.js";

const users = db.client
  .db("railbondhu")
  .collection<{ _id: ObjectId; name: string; email: string }>("user");

const stationRef = (station: StationInput): StationRef => ({
  code: station.code,
  city: station.city,
  name: station.name,
});

const emptyStation: StationRef = { code: "", city: "", name: "" };

const toAdminTrain = async (train: TrainDoc): Promise<AdminTrain> => {
  const [from, to, operator] = await Promise.all([
    Station.findOne({ _id: train.fromStationId }),
    Station.findOne({ _id: train.toStationId }),
    ObjectId.isValid(train.operatorId)
      ? users.findOne({ _id: new ObjectId(train.operatorId) })
      : null,
  ]);

  return {
    id: train._id.toHexString(),
    name: train.name,
    number: train.number,
    status: train.status,
    operator: {
      id: train.operatorId,
      name: operator?.name ?? "Unknown operator",
      email: operator?.email ?? "",
    },
    from: from ? stationRef(from) : emptyStation,
    to: to ? stationRef(to) : emptyStation,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    classes: train.classes.map((item) => ({
      code: item.code,
      label: SEAT_CLASSES[item.code],
      fare: item.fare,
      seats: item.seats,
    })),
    createdAt: train.createdAt.toISOString(),
    updatedAt: train.updatedAt.toISOString(),
  };
};

const listTrains = async (): Promise<AdminTrain[]> => {
  const trains = await Train.find().sort({ createdAt: -1 }).toArray();
  return Promise.all(trains.map(toAdminTrain));
};

const updateTrainStatus = async (
  id: string,
  status: TrainDoc["status"],
): Promise<AdminTrain | null> => {
  if (!ObjectId.isValid(id)) return null;
  const updated = await Train.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
  return updated ? toAdminTrain(updated) : null;
};

const getStats = async (): Promise<AdminStats> => {
  const [
    pendingTrains,
    publishedTrains,
    rejectedTrains,
    bookings,
    totalStations,
    registeredUsers,
  ] = await Promise.all([
    Train.countDocuments({ status: "pending" }),
    Train.countDocuments({ status: "published" }),
    Train.countDocuments({ status: "rejected" }),
    getBookingAnalytics(),
    Station.countDocuments({}),
    users.countDocuments({}),
  ]);

  return {
    pendingTrains,
    publishedTrains,
    rejectedTrains,
    totalTrains: pendingTrains + publishedTrains + rejectedTrains,
    totalBookings: bookings.totalBookings,
    confirmedBookings: bookings.confirmedBookings,
    pendingBookings: bookings.pendingBookings,
    totalPassengers: bookings.totalPassengers,
    totalStations,
    registeredUsers,
    revenue: bookings.revenue,
    monthly: bookings.monthly,
  };
};

const listBookings = async (
  filter: Filter<BookingDoc>,
  { page, limit, skip }: Pagination,
) => {
  const [data, total] = await Promise.all([
    Booking.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    Booking.countDocuments(filter),
  ]);
  return { data, meta: buildMeta(page, limit, total) };
};

export const adminService = {
  listTrains,
  updateTrainStatus,
  getStats,
  listBookings,
};
