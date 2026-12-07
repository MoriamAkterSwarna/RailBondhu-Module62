"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createStation,
  deleteStation,
  fetchStations,
  updateStation,
  type Station,
} from "@/lib/api";

const inputClassName =
  "h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20";

export default function StationsPage() {
  const [stations, setStations] = useState<Station[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [editingCode, setEditingCode] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setSearching(true);
      fetchStations(query)
        .then((data) => {
          if (active) {
            setStations(data);
            setLoadError(null);
          }
        })
        .catch((err: Error) => {
          if (active) setLoadError(err.message);
        })
        .finally(() => {
          if (active) {
            setSearching(false);
            setLoading(false);
          }
        });
    }, query ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    if (!open) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  function openNewStation() {
    setEditingCode(null);
    setName("");
    setCity("");
    setCode("");
    setError(null);
    setOpen(true);
  }

  function openEditStation(station: Station) {
    setEditingCode(station.code);
    setName(station.name);
    setCity(station.city);
    setCode(station.code);
    setError(null);
    setOpen(true);
  }

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedCode = code.trim().toUpperCase();

    if (!name.trim() || !city.trim() || !trimmedCode) {
      setError("Fill in the station name, city and code.");
      return;
    }
    if (!/^[A-Z]{2,6}$/.test(trimmedCode)) {
      setError("Code must be 2–6 letters.");
      return;
    }
    if (
      stations.some(
        (station) =>
          station.code === trimmedCode && station.code !== editingCode,
      )
    ) {
      setError("This code is already in use.");
      return;
    }

    setBusy(true);
    setError(null);
    try {
      if (editingCode) {
        const updated = await updateStation(editingCode, {
          name,
          city,
          code: trimmedCode,
        });
        setStations((current) =>
          current.map((item) =>
            item.code === editingCode ? updated : item,
          ),
        );
      } else {
        const created = await createStation({
          name,
          city,
          code: trimmedCode,
        });
        setStations((current) => [created, ...current]);
      }
      setOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save station.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(stationCode: string) {
    if (busy) return;
    setBusy(true);
    setLoadError(null);
    try {
      await deleteStation(stationCode);
      setStations((current) =>
        current.filter((station) => station.code !== stationCode),
      );
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : "Could not delete station.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Stations
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Stations operations can use as departure and arrival points.
          </p>
        </div>
        <Button
          type="button"
          onClick={openNewStation}
          className="h-9 gap-1.5 rounded-lg bg-[#15653D] px-4 text-sm font-semibold text-white hover:bg-[#15653D]/90"
        >
          <Plus className="size-4" aria-hidden />
          New station
        </Button>
      </div>

      <div className="mt-6 overflow-hidden rounded-xl border border-border bg-card shadow-sm">
        <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
          <p className="text-sm font-medium text-foreground">
            Stations <span className="text-muted-foreground">({stations.length})</span>
          </p>
          <label className="relative block w-full max-w-64">
            <span className="sr-only">Search stations</span>
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search name, city or code"
              className="h-9 w-full rounded-lg border border-border bg-background pl-9 pr-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus:border-[#15653D] focus:ring-2 focus:ring-[#15653D]/20"
            />
          </label>
        </div>

        {loadError && (
          <div
            role="alert"
            className="flex items-center justify-between gap-3 border-b border-border bg-destructive/10 px-5 py-3 text-xs text-destructive"
          >
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => setLoadError(null)}
              aria-label="Dismiss error"
              className="rounded p-1 hover:bg-destructive/10"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="w-24 px-5 py-3 font-medium">
                  Code
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-medium">
                  City
                </th>
                <th scope="col" className="w-24 px-5 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(loading || searching) && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    {searching && !loading ? "Searching..." : "Loading stations..."}
                  </td>
                </tr>
              )}
              {!loading &&
                !searching &&
                stations.map((station) => (
                  <tr key={station.id}>
                    <td className="px-5 py-3">
                      <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                        {station.code}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-medium text-foreground">
                      {station.name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{station.city}</td>
                    <td className="px-5 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Edit ${station.name}`}
                          disabled={busy}
                          onClick={() => openEditStation(station)}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                        >
                          <Pencil className="size-3.5" aria-hidden />
                        </button>
                        <button
                          type="button"
                          aria-label={`Delete ${station.name}`}
                          disabled={busy}
                          onClick={() => handleDelete(station.code)}
                          className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                        >
                          <Trash2 className="size-3.5" aria-hidden />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              {!loading && !searching && stations.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-12 text-center text-sm text-muted-foreground"
                  >
                    No stations found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="station-dialog-title"
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-border bg-card p-5 shadow-[0_24px_70px_-20px_rgba(0,0,0,0.35)]"
          >
            <div className="flex items-start justify-between gap-4">
              <h2
                id="station-dialog-title"
                className="text-base font-semibold text-foreground"
              >
                {editingCode ? "Edit station" : "New station"}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="station-name"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Station name
                </label>
                <input
                  id="station-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Jamalpur Junction"
                  autoFocus
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="station-city"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  City
                </label>
                <input
                  id="station-city"
                  value={city}
                  onChange={(event) => setCity(event.target.value)}
                  placeholder="Jamalpur"
                  className={inputClassName}
                />
              </div>

              <div>
                <label
                  htmlFor="station-code"
                  className="mb-1.5 block text-sm font-medium text-foreground"
                >
                  Code
                </label>
                <input
                  id="station-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  placeholder="JMP"
                  maxLength={6}
                  className={inputClassName}
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  2–6 letters, unique. Shown on tickets and in route plans.
                </p>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-lg bg-destructive/10 px-3 py-2 text-xs text-destructive"
                >
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => setOpen(false)}
                  className="h-9 rounded-lg px-4 text-sm font-medium"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={busy}
                  className="h-9 rounded-lg bg-[#15653D] px-5 text-sm font-semibold text-white hover:bg-[#15653D]/90"
                >
                  {busy ? "Saving..." : "Save"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
