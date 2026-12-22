import cors from "cors";
import express, { Application, NextFunction, Request, Response } from "express";
import { globalErrorHandler } from "./middleware/globalErrorHandler";
import { logger } from "./middleware/logger";
import { authRoutes } from "./modules/auth/auth.route";
import { bookingRoutes } from "./modules/bookings/booking.route";
import { eventRoutes } from "./modules/events/event.route";
import { AppError } from "./utils/AppError";
import { sendResponse } from "./utils/sendResponse";
import { initDB } from "./db";

const app: Application = express();

app.use(cors());
app.use(express.json());
app.use(logger);

let dbInitPromise: Promise<void> | null = null;

const ensureDBInitialized = (): Promise<void> => {
  if (!dbInitPromise) {
    dbInitPromise = initDB().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
};

app.use(async (_req: Request, _res: Response, next: NextFunction) => {
  try {
    await ensureDBInitialized();
    next();
  } catch (error) {
    next(error);
  }
});

app.get("/", (_req: Request, res: Response) => {
  sendResponse(res, {
    statusCode: 200,
    message: "EventHive API is running",
    data: null,
  });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/events", eventRoutes);
app.use("/api/v1/bookings", bookingRoutes);

app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new AppError(404, "Route not found"));
});

app.use(globalErrorHandler);

export default app;
