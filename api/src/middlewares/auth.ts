import type { NextFunction, Request, Response } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { ObjectId } from "mongodb";
import { client } from "../config/db.js";
import { env } from "../config/env.js";

type Role = Express.AuthUser["role"];
type UserDoc = { _id: ObjectId; name: string; email: string; role?: Role };

const users = client.db("railbondhu").collection<UserDoc>("user");
const jwks = createRemoteJWKSet(new URL(`${env.WEB_URL}/api/auth/jwks`));

export const verifyToken = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Unauthorized: token missing" });
  }
  const token = header.slice(7);

  let userId: string | undefined;
  try {
    const { payload } = await jwtVerify(token, jwks, {
      issuer: env.WEB_URL,
      audience: env.WEB_URL,
    });
    userId = payload.sub;
  } catch {
    return res
      .status(401)
      .json({ message: "Unauthorized: invalid or expired token" });
  }

  if (!userId || !ObjectId.isValid(userId)) {
    return res.status(401).json({ message: "Unauthorized: invalid token" });
  }

  const user = await users.findOne(
    { _id: new ObjectId(userId) },
    { projection: { name: 1, email: 1, role: 1 } },
  );
  if (!user) {
    return res.status(401).json({ message: "Unauthorized: user not found" });
  }

  req.user = {
    id: userId,
    name: user.name,
    email: user.email,
    role: user.role ?? "passenger",
  };
  next();
};

export const requireRole =
  (...roles: Role[]) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: "Forbidden: access denied" });
    }
    next();
  };