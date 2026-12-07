"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import type { Station } from "@/types/station";
import { SEAT_CLASSES, type SeatClassCode, type Train } from "@/types/train";

type ClassRow = { code: SeatClassCode; fare: string; seats: string };

const CLASS_CODES = Object.keys(SEAT_CLASSES) as SeatClassCode[];
const selectStyle =
  "h-9 w-full rounded-md border border-input bg-background px-3 text-sm";
const inputStyle = selectStyle;

export function TrainForm({ stations }: { stations: Station[] }) {
  const router = useRouter();
  const { data: session } = authClient.useSession();
  const [rows, setRows] = useState<ClassRow[]>([
    { code: "S_CHAIR", fare: "", seats: "" },
  ]);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const unusedCodes = CLASS_CODES.filter(
    (code) => !rows.some((row) => row.code === code),
  );
  const totalSeats = rows.reduce(
    (sum, row) => sum + (Number(row.seats) || 0),
    0,
  );

  function updateRow(index: number, changes: Partial<ClassRow>) {
    setRows((current) =>
      current.map((row, i) => (i === index ? { ...row, ...changes } : row)),
    );
  }

  function addRow() {
    const next = unusedCodes[0];
    if (next) {
      setRows((current) => [...current, { code: next, fare: "", seats: "" }]);
    }
  }

  function removeRow(index: number) {
    setRows((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;

    const form = new FormData(event.currentTarget);
    setSaving(true);
    setError("");

    try {
      const train = await api<Train>("/trains", {
        method: "POST",
        body: JSON.stringify({
          name: form.get("name"),
          number: form.get("number"),
          fromStationId: form.get("fromStationId"),
          toStationId: form.get("toStationId"),
          departureTime: form.get("departureTime"),
          arrivalTime: form.get("arrivalTime"),
          classes: rows.map((row) => ({
            code: row.code,
            fare: Number(row.fare),
            seats: Number(row.seats),
          })),
          operatorId: session.user.id,
        }),
      });

      toast.success("Train submitted for admin approval", {
        description: `${train.name} #${train.number} is now Pending review.`,
      });
      router.push("/dashboard/operator/trains");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 max-w-3xl space-y-6">
      <section className="space-y-4 rounded-lg border border-border p-6">
        <div>
          <h2 className="font-medium">Train details</h2>
          <p className="text-sm text-muted-foreground">
            Direct route: the train runs from one station to another at the same
            time every day (Bangladesh time).
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="name" className="text-sm font-medium">
              Train name
            </label>
            <input
              id="name"
              name="name"
              placeholder="Cox's Bazar Express"
              required
              className={inputStyle}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="number" className="text-sm font-medium">
              Train number
            </label>
            <input
              id="number"
              name="number"
              placeholder="814"
              required
              className={inputStyle}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="fromStationId" className="text-sm font-medium">
              From station
            </label>
            <select
              id="fromStationId"
              name="fromStationId"
              defaultValue=""
              required
              className={selectStyle}
            >
              <option value="" disabled>
                Select station
              </option>
              {stations.map((station) => (
                <option key={station._id} value={station._id}>
                  {station.city} · {station.name} ({station.code})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-2">
            <label htmlFor="toStationId" className="text-sm font-medium">
              To station
            </label>
            <select
              id="toStationId"
              name="toStationId"
              defaultValue=""
              required
              className={selectStyle}
            >
              <option value="" disabled>
                Select station
              </option>
              {stations.map((station) => (
                <option key={station._id} value={station._id}>
                  {station.city} · {station.name} ({station.code})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label htmlFor="departureTime" className="text-sm font-medium">
              Departure time
            </label>
            <input
              id="departureTime"
              name="departureTime"
              type="time"
              required
              className={inputStyle}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="arrivalTime" className="text-sm font-medium">
              Arrival time
            </label>
            <input
              id="arrivalTime"
              name="arrivalTime"
              type="time"
              required
              className={inputStyle}
            />
          </div>
        </div>
      </section>

      <section className="space-y-4 rounded-lg border border-border p-6">
        <div>
          <h2 className="font-medium">Classes and fares</h2>
          <p className="text-sm text-muted-foreground">
            Seats are counted per class. Fares are in BDT per seat. Each class
            once.
          </p>
        </div>

        <div className="grid grid-cols-[1fr_120px_120px_auto] gap-3 text-xs font-medium text-muted-foreground">
          <span>Class</span>
          <span>Fare (৳)</span>
          <span>Seats</span>
          <span />
        </div>

        {rows.map((row, index) => (
          <div
            key={index}
            className="grid grid-cols-[1fr_120px_120px_auto] items-center gap-3"
          >
            <select
              aria-label="Class"
              value={row.code}
              onChange={(event) =>
                updateRow(index, {
                  code: event.target.value as SeatClassCode,
                })
              }
              className={selectStyle}
            >
              {CLASS_CODES.filter(
                (code) => code === row.code || unusedCodes.includes(code),
              ).map((code) => (
                <option key={code} value={code}>
                  {SEAT_CLASSES[code]} ({code})
                </option>
              ))}
            </select>
            <input
              aria-label="Fare"
              type="number"
              min={1}
              value={row.fare}
              onChange={(event) =>
                updateRow(index, { fare: event.target.value })
              }
              required
              className={inputStyle}
            />
            <input
              aria-label="Seats"
              type="number"
              min={1}
              value={row.seats}
              onChange={(event) =>
                updateRow(index, { seats: event.target.value })
              }
              required
              className={inputStyle}
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => removeRow(index)}
              disabled={rows.length === 1}
            >
              Remove
            </Button>
          </div>
        ))}

        <div className="flex items-center justify-between">
          <Button
            type="button"
            variant="outline"
            onClick={addRow}
            disabled={unusedCodes.length === 0}
          >
            Add class
          </Button>
          <p className="text-sm text-muted-foreground">
            {rows.length} classes · {totalSeats} seats per trip
          </p>
        </div>
      </section>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving || !session}>
          {saving ? "Submitting..." : "Submit for approval"}
        </Button>
      </div>
    </form>
  );
}
