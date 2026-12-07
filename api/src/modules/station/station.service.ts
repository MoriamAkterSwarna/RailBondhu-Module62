import { ObjectId, type Filter } from "mongodb";
import { Station, type StationInput } from "./station.model.js";

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const getStationById = async (id: string) => {
  if (!ObjectId.isValid(id)) {
    return null;
  }
  return Station.findOne({ _id: new ObjectId(id) });
};

const listStationsService = async (
  search?: string,
): Promise<StationInput[]> => {
  const term = search?.trim();
  const filter: Filter<StationInput> = term
    ? {
        $or: [
          { name: { $regex: escapeRegex(term), $options: "i" } },
          { city: { $regex: escapeRegex(term), $options: "i" } },
          { code: { $regex: escapeRegex(term), $options: "i" } },
        ],
      }
    : {};

  return Station.find(filter).toArray();
};

const createStationService = async (
  input: StationInput,
): Promise<StationInput> => {
  const { name, city, code } = input;
  const station: StationInput = { name, city, code };

  await Station.insertOne(station);

  return station;
};

const updateStationService = async (
  code: string,
  input: StationInput,
): Promise<StationInput | null> => {
  const { name, city, code: newCode } = input;
  return Station.findOneAndUpdate(
    { code },
    { $set: { name, city, code: newCode } },
    { returnDocument: "after" },
  );
};

const removeStationService = async (code: string): Promise<boolean> => {
  const result = await Station.deleteOne({ code });
  return result.deletedCount > 0;
};

export const stationService = {
  getStationById,
  listStationsService,
  createStationService,
  updateStationService,
  removeStationService,
};
