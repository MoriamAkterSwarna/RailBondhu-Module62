import "express";

declare global {
  namespace Express {
    interface AuthUser {
      id: string;
      name: string;
      email: string;
      role: "passenger" | "operator" | "admin";
    }
    interface Request {
      user?: AuthUser;
    }
  }
}

export {};
