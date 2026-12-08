import { ObjectId } from "mongodb";
import { getBookingAnalytics } from "../booking/booking.analytics.js";
import {
  Booking,
  type BookingDoc,
  type TripBooking,
} from "../booking/booking.model.js";
import { Station } from "../station/station.model.js";
import {
  type OperatorStats,
  Train,
  type ScheduleStation,
  type ScheduleTrain,
  type TrainClass,
  type TrainDoc,
} from "./train.model.js";

export type CreateTrainInput = {
  name: string;
  number: string;
  fromStationId: string;
  toStationId: string;
  departureTime: string;
  arrivalTime: string;
  classes: TrainClass[];
  operatorId: string;
};

const createTrain = async (input: CreateTrainInput): Promise<TrainDoc> => {
  const now = new Date();
  const doc: TrainDoc = {
    _id: new ObjectId(),
    name: input.name.trim(),
    number: input.number.trim(),
    fromStationId: new ObjectId(input.fromStationId),
    toStationId: new ObjectId(input.toStationId),
    departureTime: input.departureTime,
    arrivalTime: input.arrivalTime,
    classes: input.classes,
    operatorId: input.operatorId,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  await Train.insertOne(doc);
  return doc;
};

const getTrainsByOperator = async (operatorId: string): Promise<TrainDoc[]> => {
  return Train.find({ operatorId }).sort({ createdAt: -1 }).toArray();
};

const getBookingsByOperator = async (
  operatorId: string,
): Promise<TripBooking[]> => {
  const trains = await Train.find({ operatorId })
    .project<{ _id: ObjectId }>({ _id: 1 })
    .toArray();
  const trainIds = trains.map((train) => train._id);
  if (trainIds.length === 0) return [];

  return Booking.find({ trainId: { $in: trainIds } })
    .sort({ date: -1, createdAt: -1 })
    .project<TripBooking>({
      _id: 0,
      pnr: 1,
      trainName: 1,
      trainNumber: 1,
      from: 1,
      to: 1,
      date: 1,
      departureTime: 1,
      arrivalTime: 1,
      className: 1,
      coach: 1,
      seats: 1,
      passengers: 1,
      total: 1,
      status: 1,
    })
    .toArray();
};

const cancelBookingByOperator = async (
  operatorId: string,
  pnr: string,
): Promise<TripBooking | null> => {
  const booking = await Booking.findOne({ pnr });
  if (!booking) return null;

  const train = await Train.findOne(
    { _id: booking.trainId, operatorId },
    { projection: { _id: 1 } },
  );
  if (!train) return null;

  if (booking.status === "CANCELLED") {
    throw new Error("Trip is already cancelled");
  }
  if (booking.status === "FAILED") {
    throw new Error("Failed bookings cannot be cancelled");
  }

  return Booking.findOneAndUpdate(
    { _id: booking._id },
    { $set: { status: "CANCELLED", updatedAt: new Date() } },
    {
      returnDocument: "after",
      projection: {
        _id: 0,
        pnr: 1,
        trainName: 1,
        trainNumber: 1,
        from: 1,
        to: 1,
        date: 1,
        departureTime: 1,
        arrivalTime: 1,
        className: 1,
        coach: 1,
        seats: 1,
        passengers: 1,
        total: 1,
        status: 1,
      },
    },
  );
};

const getStatsByOperator = async (
  operatorId: string,
): Promise<OperatorStats> => {
  const trains = await Train.find({ operatorId })
    .project<{ _id: ObjectId; status: TrainDoc["status"] }>({
      _id: 1,
      status: 1,
    })
    .toArray();
  const trainIds = trains.map((train) => train._id);
  const bookings = await getBookingAnalytics({ trainId: { $in: trainIds } });

  return {
    totalTrains: trains.length,
    pendingTrains: trains.filter((train) => train.status === "pending").length,
    publishedTrains: trains.filter((train) => train.status === "published").length,
    rejectedTrains: trains.filter((train) => train.status === "rejected").length,
    totalBookings: bookings.totalBookings,
    confirmedBookings: bookings.confirmedBookings,
    totalPassengers: bookings.totalPassengers,
    revenue: bookings.revenue,
    monthly: bookings.monthly,
  };
};

const getTrainById = async (id: string): Promise<TrainDoc | null> => {
  return Train.findOne({ _id: new ObjectId(id) });
};

const toScheduleStation = (station: {
  code: string;
  city: string;
  name: string;
}): ScheduleStation => ({
  code: station.code,
  city: station.city,
  name: station.name,
});

const listSchedule = async (): Promise<ScheduleTrain[]> => {
  const trains = await Train.find({ status: { $ne: "rejected" } })
    .sort({ departureTime: 1 })
    .toArray();

  return Promise.all(
    trains.map(async (train) => {
      const [from, to] = await Promise.all([
        Station.findOne({ _id: train.fromStationId }),
        Station.findOne({ _id: train.toStationId }),
      ]);
      return {
        id: train._id.toHexString(),
        name: train.name,
        number: train.number,
        from: from
          ? toScheduleStation(from)
          : { code: "", city: "", name: "" },
        to: to ? toScheduleStation(to) : { code: "", city: "", name: "" },
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        seats: train.classes.reduce((total, item) => total + item.seats, 0),
        minFare: train.classes.length
          ? Math.min(...train.classes.map((item) => item.fare))
          : 0,
        status: train.status,
      };
    }),
  );
};

export const trainService = {
  createTrain,
  getTrainsByOperator,
  getBookingsByOperator,
  cancelBookingByOperator,
  getStatsByOperator,
  getTrainById,
  listSchedule,
};
