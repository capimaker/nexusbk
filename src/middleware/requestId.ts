import type { Request, Response, NextFunction } from "express";
import { randomUUID } from "crypto"; // disponible desde Node 14+

export function requestIdMiddleware(req: Request, res: Response, next: NextFunction) {
  // Genera un UUID único por request
  const id = randomUUID();

  // Lo guarda en res.locals (tipado en express.d.ts)
  res.locals.requestId = id;

  // También lo adjunta a los headers para debugging externo
  res.setHeader("X-Request-Id", id);

  next();
}
