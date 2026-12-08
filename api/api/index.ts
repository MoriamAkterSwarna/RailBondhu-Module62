import type { IncomingMessage, ServerResponse } from "node:http";
import { app } from "../src/app.js";
import { connectDB } from "../src/config/db.js";

let connection: Promise<void> | null = null;

export default async function handler(
  req: IncomingMessage,
  res: ServerResponse,
) {
  // Reuse warm serverless DB connection; reset on failure so next request retries
  connection ??= connectDB().catch((error: unknown) => {
    connection = null;
    throw error;
  });
  await connection;
  return app(req, res);
}
