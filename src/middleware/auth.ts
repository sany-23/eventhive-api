import { NextFunction, Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config";
import { USER_ROLES, UserRole } from "../types";
import { AppError } from "../utils/AppError";

const VALID_ROLES: ReadonlySet<string> = new Set(Object.values(USER_ROLES));

const extractToken = (authorizationHeader: string | undefined): string => {
  if (!authorizationHeader) {
    throw new AppError(401, "Authentication token is missing");
  }

  const trimmed = authorizationHeader.trim();
  if (!trimmed) {
    throw new AppError(401, "Authentication token is missing");
  }

  if (/^bearer\s+/i.test(trimmed)) {
    const token = trimmed.replace(/^bearer\s+/i, "").trim();
    if (!token) {
      throw new AppError(401, "Authentication token is missing");
    }
    return token;
  }

  return trimmed;
};

export const auth = (...allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const token = extractToken(req.headers.authorization);
      const decoded = jwt.verify(token, config.jwtSecret);

      if (typeof decoded !== "object" || decoded === null) {
        throw new AppError(401, "Invalid or expired token");
      }

      const payload = decoded as JwtPayload & { id?: unknown; role?: unknown };

      if (
        typeof payload.id !== "number" ||
        !Number.isInteger(payload.id) ||
        payload.id <= 0 ||
        typeof payload.role !== "string" ||
        !VALID_ROLES.has(payload.role)
      ) {
        throw new AppError(401, "Invalid token payload");
      }

      req.user = {
        id: payload.id,
        role: payload.role as UserRole,
      };

      if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
        throw new AppError(403, "You are not authorized to access this resource");
      }

      next();
    } catch (error) {
      if (error instanceof AppError) {
        next(error);
        return;
      }
      next(new AppError(401, "Invalid or expired token"));
    }
  };
};
