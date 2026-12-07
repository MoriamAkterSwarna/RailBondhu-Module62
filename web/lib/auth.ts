import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { nextCookies } from "better-auth/next-js";
import { MongoClient } from "mongodb";

const mongoClient = new MongoClient(
  process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017",
);

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  trustedOrigins: async () => {
    const origins: string[] = [];
    if (process.env.VERCEL_URL) origins.push(`https://${process.env.VERCEL_URL}`);
    if (process.env.NODE_ENV !== "production") origins.push("http://localhost:3000");
    return origins;
  },
  database: mongodbAdapter(mongoClient.db("railbondhu"), {
    client: mongoClient,
    transaction: false,
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: ["passenger", "operator", "admin"],
        defaultValue: "passenger",
      },
    },
  },
  plugins: [nextCookies()],
});
