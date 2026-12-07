import { api, type PaymentInitiation } from "@/lib/api";
import type {
  Booking,
  BookingDraft,
  SeatMapResult,
  TrainSearchResult,
} from "@/types/booking";
import type { SeatClassCode } from "@/types/train";

const DRAFT_KEY = "railbondhu-booking-draft";

export const saveDraft = (draft: BookingDraft) => {
  sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
};

export const loadDraft = (): BookingDraft | null => {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY);
    return raw ? (JSON.parse(raw) as BookingDraft) : null;
  } catch {
    return null;
  }
};

export const subscribeDraft = () => () => {};

export const getDraftSnapshot = () => {
  try {
    return sessionStorage.getItem(DRAFT_KEY) ?? "";
  } catch {
    return "";
  }
};

export const getDraftServerSnapshot = () => "";

export const parseDraft = (raw: string): BookingDraft | null => {
  try {
    return raw ? (JSON.parse(raw) as BookingDraft) : null;
  } catch {
    return null;
  }
};

export const clearDraft = () => {
  sessionStorage.removeItem(DRAFT_KEY);
};

export const searchTrains = (from: string, to: string, date: string) =>
  api<TrainSearchResult[]>(
    `/bookings/search?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}&date=${encodeURIComponent(date)}`,
  );

export const fetchSeatMap = (
  trainId: string,
  date: string,
  classCode: SeatClassCode,
) =>
  api<SeatMapResult>(
    `/bookings/seats?trainId=${encodeURIComponent(trainId)}&date=${encodeURIComponent(date)}&classCode=${encodeURIComponent(classCode)}`,
  );

export const createBooking = (draft: BookingDraft) =>
  api<{ pnr: string; transactionId: string; amount: number }>("/bookings", {
    method: "POST",
    body: JSON.stringify({
      trainId: draft.trainId,
      date: draft.date,
      classCode: draft.classCode,
      seats: draft.seats,
      passengers: draft.passengers,
      contact: draft.contact,
    }),
  });

export const fetchBooking = (pnr: string) =>
  api<Booking>(`/bookings/${encodeURIComponent(pnr)}`);

export const fetchMyBookings = (email: string) =>
  api<Booking[]>(`/bookings?email=${encodeURIComponent(email)}`);

export const initiateBookingPayment = (pnr: string) =>
  api<PaymentInitiation>("/payment/init", {
    method: "POST",
    body: JSON.stringify({ pnr }),
  });

export const formatDate = (value: string) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));

export const dateOptions = (count = 7) =>
  Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    return {
      value,
      weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short" }).format(
        date,
      ),
      day: String(date.getDate()).padStart(2, "0"),
      month: new Intl.DateTimeFormat("en-GB", { month: "short" }).format(date),
    };
  });

export const journeyDuration = (start: string, end: string) => {
  const toMinutes = (time: string) => {
    const [hours = "0", minutes = "0"] = time.split(":");
    return Number(hours) * 60 + Number(minutes);
  };
  const minutes = (toMinutes(end) - toMinutes(start) + 1440) % 1440;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
};
