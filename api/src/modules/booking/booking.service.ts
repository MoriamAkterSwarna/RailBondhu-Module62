import { ObjectId } from "mongodb";
import { paymentService } from "../payment/payment.service.js";
import { Station, type StationInput } from "../station/station.model.js";
import {
  SEAT_CLASSES,
  Train,
  type TrainClass,
  type TrainClassCode,
} from "../train/train.model.js";
import {
  Booking,
  type BookingDoc,
  type BookingStatus,
  type Passenger,
  type SearchClass,
  type SeatInfo,
  type SeatMapResult,
  type StationRef,
  type TrainSearchResult,
} from "./booking.model.js";

const COACH_SIZE = 48;
const HOLD_MINUTES = 30;
const SERVICE_CHARGE_PER_SEAT = 20;
const PNR_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

const COACH_PREFIX: Record<TrainClassCode, string> = {
  S_CHAIR: "CHA",
  SNIGDHA: "SNIG",
  AC_S: "ACS",
  AC_B: "ACB",
};

const BERTH_LABELS = ["Window", "Side lower", "Side upper", "Middle"];

let indexPromise: Promise<unknown> | null = null;

const ensureBookingIndexes = () => {
  indexPromise ??= Promise.all([
    Booking.createIndex({ pnr: 1 }, { unique: true }),
    Booking.createIndex({ transactionId: 1 }, { unique: true }),
    Booking.createIndex({ trainId: 1, date: 1, classCode: 1 }),
  ]);
  return indexPromise;
};

const isValidDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));

const resolveStationDoc = async (value: string) => {
  const term = value.trim();
  if (!term) return null;
  return Station.findOne(
    ObjectId.isValid(term)
      ? { _id: new ObjectId(term) }
      : { code: term.toUpperCase() },
  );
};

const toStationRef = (station: StationInput): StationRef => ({
  code: station.code,
  city: station.city,
  name: station.name,
});

const getOccupiedSeats = async (
  trainId: string,
  date: string,
  classCode: TrainClassCode,
) => {
  const cutoff = new Date(Date.now() - HOLD_MINUTES * 60_000);
  const bookings = await Booking.find({
    trainId: new ObjectId(trainId),
    date,
    classCode,
    $or: [
      { status: "CONFIRMED" },
      { status: "PENDING_PAYMENT", createdAt: { $gte: cutoff } },
    ],
  }).toArray();
  return new Set(bookings.flatMap((booking) => booking.seats));
};

const toSearchClass = (item: TrainClass, occupied: Set<number>): SearchClass => ({
  code: item.code,
  label: SEAT_CLASSES[item.code],
  fare: item.fare,
  seats: item.seats,
  available: Math.max(0, item.seats - occupied.size),
});

const searchTrains = async (
  from: string,
  to: string,
  date: string,
): Promise<TrainSearchResult[]> => {
  if (!isValidDate(date)) {
    throw new Error("Invalid journey date");
  }

  const [fromStation, toStation] = await Promise.all([
    resolveStationDoc(from),
    resolveStationDoc(to),
  ]);
  if (!fromStation || !toStation) {
    throw new Error("Unknown departure or arrival station");
  }

  const trains = await Train.find({
    fromStationId: fromStation._id,
    toStationId: toStation._id,
    status: { $ne: "rejected" },
  }).toArray();

  return Promise.all(
    trains.map(async (train) => {
      const id = train._id.toHexString();
      const classes = await Promise.all(
        train.classes.map(async (item) =>
          toSearchClass(item, await getOccupiedSeats(id, date, item.code)),
        ),
      );
      return {
        id,
        name: train.name,
        number: train.number,
        from: toStationRef(fromStation),
        to: toStationRef(toStation),
        departureTime: train.departureTime,
        arrivalTime: train.arrivalTime,
        status: train.status,
        classes,
      };
    }),
  );
};

const getSeatMap = async (
  trainId: string,
  date: string,
  classCode: TrainClassCode,
): Promise<SeatMapResult> => {
  if (!ObjectId.isValid(trainId) || !isValidDate(date)) {
    throw new Error("Invalid trip details");
  }

  const train = await Train.findOne({ _id: new ObjectId(trainId) });
  const classInfo = train?.classes.find((item) => item.code === classCode);
  if (!train || !classInfo) {
    throw new Error("Train or class not found");
  }

  const [fromStation, toStation, occupied] = await Promise.all([
    Station.findOne({ _id: train.fromStationId }),
    Station.findOne({ _id: train.toStationId }),
    getOccupiedSeats(trainId, date, classCode),
  ]);

  const seats: SeatInfo[] = Array.from(
    { length: classInfo.seats },
    (_, index) => {
      const number = index + 1;
      return {
        number,
        coach: `${COACH_PREFIX[classCode]}-${Math.ceil(number / COACH_SIZE)}`,
        berth: BERTH_LABELS[(number - 1) % BERTH_LABELS.length] ?? "Window",
        booked: occupied.has(number),
      };
    },
  );

  const classes = await Promise.all(
    train.classes.map(async (item) =>
      toSearchClass(item, await getOccupiedSeats(trainId, date, item.code)),
    ),
  );

  return {
    train: {
      id: trainId,
      name: train.name,
      number: train.number,
      from: fromStation ? toStationRef(fromStation) : { code: "", city: "", name: "" },
      to: toStation ? toStationRef(toStation) : { code: "", city: "", name: "" },
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
    },
    date,
    classes,
    classCode,
    className: SEAT_CLASSES[classCode],
    seats,
  };
};

export type CreateBookingInput = {
  trainId: string;
  date: string;
  classCode: TrainClassCode;
  seats: number[];
  passengers: Passenger[];
  contact: { phone: string; email: string };
};

const generatePnr = () =>
  Array.from(
    { length: 6 },
    () => PNR_ALPHABET[Math.floor(Math.random() * PNR_ALPHABET.length)] ?? "A",
  ).join("");

const createBooking = async (input: CreateBookingInput): Promise<BookingDoc> => {
  if (!ObjectId.isValid(input.trainId) || !isValidDate(input.date)) {
    throw new Error("Invalid trip details");
  }
  if (input.seats.length < 1 || input.seats.length > 4) {
    throw new Error("Choose between 1 and 4 seats");
  }
  if (new Set(input.seats).size !== input.seats.length) {
    throw new Error("Duplicate seats are not allowed");
  }
  if (input.passengers.length !== input.seats.length) {
    throw new Error("Add passenger details for every seat");
  }

  const train = await Train.findOne({ _id: new ObjectId(input.trainId) });
  const classInfo = train?.classes.find((item) => item.code === input.classCode);
  if (!train || !classInfo) {
    throw new Error("Train or class not found");
  }

  const occupied = await getOccupiedSeats(
    input.trainId,
    input.date,
    input.classCode,
  );
  const unavailable = input.seats.some(
    (seat) =>
      !Number.isInteger(seat) ||
      seat < 1 ||
      seat > classInfo.seats ||
      occupied.has(seat),
  );
  if (unavailable) {
    throw new Error("One or more selected seats are no longer available");
  }

  const [fromStation, toStation] = await Promise.all([
    Station.findOne({ _id: train.fromStationId }),
    Station.findOne({ _id: train.toStationId }),
  ]);

  const serviceCharge = SERVICE_CHARGE_PER_SEAT * input.seats.length;
  const booking: BookingDoc = {
    _id: new ObjectId(),
    pnr: generatePnr(),
    transactionId: paymentService.generateTranId(),
    trainId: train._id,
    trainName: train.name,
    trainNumber: train.number,
    from: fromStation ? toStationRef(fromStation) : { code: "", city: "", name: "" },
    to: toStation ? toStationRef(toStation) : { code: "", city: "", name: "" },
    date: input.date,
    departureTime: train.departureTime,
    arrivalTime: train.arrivalTime,
    classCode: input.classCode,
    className: SEAT_CLASSES[input.classCode],
    coach: `${COACH_PREFIX[input.classCode]}-${Math.ceil(
      Math.min(...input.seats) / COACH_SIZE,
    )}`,
    seats: [...input.seats].sort((a, b) => a - b),
    passengers: input.passengers,
    contact: input.contact,
    farePerSeat: classInfo.fare,
    serviceCharge,
    total: classInfo.fare * input.seats.length + serviceCharge,
    status: "PENDING_PAYMENT",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  await ensureBookingIndexes();
  await Booking.insertOne(booking);
  return booking;
};

const findBookingByPnr = (pnr: string) => Booking.findOne({ pnr });

const findBookingByTransactionId = (transactionId: string) =>
  Booking.findOne({ transactionId });

const confirmBooking = (transactionId: string, valId: string) =>
  Booking.updateOne(
    { transactionId, status: "PENDING_PAYMENT" },
    { $set: { status: "CONFIRMED", valId, updatedAt: new Date() } },
  );

const markBookingStatus = (transactionId: string, status: BookingStatus) =>
  Booking.updateOne(
    { transactionId, status: "PENDING_PAYMENT" },
    { $set: { status, updatedAt: new Date() } },
  );

const listBookings = (email: string) =>
  Booking.find({ "contact.email": email }).sort({ createdAt: -1 }).toArray();

export const bookingService = {
  ensureBookingIndexes,
  searchTrains,
  getSeatMap,
  createBooking,
  findBookingByPnr,
  findBookingByTransactionId,
  confirmBooking,
  markBookingStatus,
  listBookings,
};
