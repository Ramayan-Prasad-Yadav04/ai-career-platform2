import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { ForbiddenError, UnauthorizedError } from "../types/errors.js";

const JwtClaimsSchema = z.object({
  sub: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  id: z.string().uuid().optional(),
  email: z.string().email().optional(),
  role: z.enum(["student", "admin"]).default("student"),
});

/**
 * Verifies the Bearer JWT from the Authorization header and populates `req.user`.
 */
export function authMiddleware(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(
      new UnauthorizedError("Missing or malformed Authorization Bearer token")
    );
  }

  const token = authHeader.slice("Bearer ".length).trim();
  if (!token) {
    return next(new UnauthorizedError("Empty bearer token"));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    if (typeof decoded === "string") {
      return next(new UnauthorizedError("Invalid token payload"));
    }

    const parsed = JwtClaimsSchema.safeParse(decoded);
    if (!parsed.success) {
      return next(new UnauthorizedError("Invalid JWT claims"));
    }

    const userId = parsed.data.sub ?? parsed.data.userId ?? parsed.data.id;
    if (!userId) {
      return next(
        new UnauthorizedError("Token missing user identifier (sub/userId/id)")
      );
    }

    req.user = {
      id: userId,
      email: parsed.data.email,
      role: parsed.data.role,
    };

    return next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new UnauthorizedError("JWT token has expired"));
    }
    return next(new UnauthorizedError("Invalid JWT token"));
  }
}

/**
 * Role-based access guard factory. Must run after `authMiddleware`.
 */
export function requireRole(...allowedRoles: Array<"student" | "admin">) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!allowedRoles.includes(req.user.role)) {
      return next(new ForbiddenError("Access denied for current role"));
    }
    return next();
  };
}
