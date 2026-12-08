import { getToken } from "@/lib/get-token";
import type { ScheduleTrain } from "@/types/schedule";

const API_URL =
  process.env.API_UPSTREAM_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:5000";

const resolveUrl = (path: string) =>
  typeof window === "undefined" ? `${API_URL}${path}` : path;

export type Station = {
  id: string;
  _id: string;
  code: string;
  name: string;
  city: string;
};

export type StationInput = Omit<Station, "id" | "_id">;

type StationRecord = {
  _id?: string;
  id?: string;
  name: string;
  city: string;
  code: string;
};

const normalizeStation = (record: StationRecord): Station => ({
  id: record.id ?? record._id ?? record.code,
  _id: record._id ?? record.id ?? record.code,
  name: record.name,
  city: record.city,
  code: record.code,
});

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  let response: Response;
  try {
    response = await fetch(resolveUrl(path), {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Could not reach the API. Is the backend running?");
  }

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined") {
      window.location.replace("/login");
    }
    const payload = (await response.json().catch(() => null)) as {
      message?: unknown;
    } | null;
    throw new Error(
      typeof payload?.message === "string"
        ? payload.message
        : `Request failed (${response.status})`,
    );
  }

  if (response.status === 204) {
    return null as T;
  }
  return (await response.json()) as T;
};

export const authApi = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const token = await getToken();
  if (!token) throw new Error("Please log in to continue");
  return api<T>(path, {
    ...init,
    headers: { ...init?.headers, Authorization: `Bearer ${token}` },
  });
};
export const api = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const normalized = path.startsWith("/api/")
    ? path
    : `/api${path.startsWith("/") ? path : `/${path}`}`;
  return request<T>(normalized, init);
};

export const fetchSchedule = () => api<ScheduleTrain[]>("/trains/schedule");

export type CustomerInfo = {
  name: string;
  email: string;
  phone: string;
};

export type PaymentInitiation = {
  url: string;
  tran_id: string;
};

export const initiatePayment = (
  amount: number,
  customerInfo: CustomerInfo,
) =>
  api<PaymentInitiation>("/payment/init", {
    method: "POST",
    body: JSON.stringify({ amount, ...customerInfo }),
  });

export const fetchStations = async (search?: string): Promise<Station[]> => {
  const term = search?.trim();
  const query = term ? `?search=${encodeURIComponent(term)}` : "";
  const records = await request<StationRecord[]>(`/api/stations${query}`);
  return records.map(normalizeStation);
};

export const createStation = async (
  station: StationInput,
): Promise<Station> => {
  const record = await authApi<StationRecord>("/stations", {
    method: "POST",
    body: JSON.stringify(station),
  });
  return normalizeStation(record);
};

export const updateStation = async (
  code: string,
  station: Partial<StationInput>,
): Promise<Station> => {
  const record = await authApi<StationRecord>(
    `/stations/${encodeURIComponent(code)}`,
    {
      method: "PUT",
      body: JSON.stringify(station),
    },
  );
  return normalizeStation(record);
};

export const deleteStation = async (code: string): Promise<null> => {
  return authApi<null>(`/stations/${encodeURIComponent(code)}`, {
    method: "DELETE",
  });
};
