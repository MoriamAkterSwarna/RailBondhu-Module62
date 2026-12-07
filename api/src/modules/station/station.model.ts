import type { ObjectId } from "mongodb";
import { db } from "../../config/db.js";


export interface StationInput {
  name: string;
  city: string;
  code: string;
}


export const Station = db.collection<StationInput>("stations");


