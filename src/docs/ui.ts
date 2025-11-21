
// src/docs/ui.ts
import swaggerUi from "swagger-ui-express";
import { swaggerSpec } from "./swagger.js";
import type { Express } from "express";

export function mountSwagger(app: Express) {
  // Debug: ver el JSON generado
  app.get("/openapi.json", (_req, res) => res.json(swaggerSpec));

  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    swaggerOptions: { persistAuthorization: true, displayRequestDuration: true },
  }));
}
