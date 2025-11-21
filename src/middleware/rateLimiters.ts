// src/middleware/rateLimiters.ts
import type { Request, Response } from "express";
import rateLimit, { type RateLimitRequestHandler } from "express-rate-limit";

function getClientIp(req: Request): string {
  // x-forwarded-for (primer IP) -> req.ip -> remoteAddress -> 'unknown'
  const xff = req.headers["x-forwarded-for"];
  const first = Array.isArray(xff) ? xff[0] : xff;
  return (
    first?.toString() ||
    req.ip ||
    req.socket.remoteAddress ||
    "unknown"
  );
}

/** General: 1000 req / 15 min por IP */
export const generalLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000,
  standardHeaders: true,
  legacyHeaders: false,
});

/** Auth: 20 intentos / 10 min (solo penaliza fallos) */
export const authLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiados intentos. Intenta más tarde." },
  skipSuccessfulRequests: true,
});

/** Upload por IP (si lo quieres mantener) */
export const uploadLimiter: RateLimitRequestHandler = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiadas subidas. Intenta en 1 minuto." },
});

/** Upload por USUARIO (fallback a IP si no hay JWT) */
export const uploadLimiterByUser: RateLimitRequestHandler = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Demasiadas subidas, espera un minuto antes de volver a intentar." },
  keyGenerator: (req: Request, _res: Response): string => {
    const userId = (req as any).user?.id as number | undefined;
    if (userId !== undefined && userId !== null) {
      return `user:${String(userId)}`; // siempre string
    }
    return `ip:${getClientIp(req)}`;   // siempre string
  },
});
