import { Server } from "http";
import app from "./app";
import { config } from "./config";
import { initDB, pool } from "./db";

let server: Server;

const startServer = async (): Promise<void> => {
  try {
    await initDB();
    server = app.listen(config.port, () => {
      console.log(`EventHive API server running on port ${config.port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    await pool.end();
    process.exit(1);
  }
};

const shutdown = async (signal: string): Promise<void> => {
  console.log(`Received ${signal}. Shutting down server...`);
  if (server) {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  } else {
    await pool.end();
    process.exit(0);
  }
};

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});

if (!process.env.VERCEL) {
  void startServer();
}

export default app;