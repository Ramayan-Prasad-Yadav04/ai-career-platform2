import cors from "cors";
import express from "express";
import * as helmetModule from "helmet";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { createApiRouter } from "./routes/api.routes.js";

type HelmetFactory = () => express.RequestHandler;
const helmet =
  (helmetModule as unknown as { default?: HelmetFactory }).default ??
  (helmetModule as unknown as HelmetFactory);

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: "1mb" }));

  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok", service: "careerpath-ai-backend" });
  });

  app.use("/api", createApiRouter());

  app.use((_req, res) => {
    res.status(404).json({
      error: {
        code: "NOT_FOUND",
        message: "Route not found",
      },
    });
  });

  app.use(errorMiddleware);

  return app;
}
