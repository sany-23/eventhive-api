import fs from "fs";
import path from "path";
import { NextFunction, Request, Response } from "express";

const logFilePath = process.env.VERCEL
  ? path.join("/tmp", "logger.txt")
  : path.join(process.cwd(), "logger.txt");

export const logger = (req: Request, res: Response, next: NextFunction): void => {
  const startTime = Date.now();

  res.on("finish", () => {
    const durationMs = Date.now() - startTime;
    const timestamp = new Date().toISOString();
    const logLine = `[${timestamp}] ${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms\n`;

    fs.appendFile(logFilePath, logLine, (err) => {
      if (err) {
        console.error("Failed to write request log:", err.message);
      }
    });
  });

  next();
};
