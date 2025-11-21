import type { IncomingMessage, ServerResponse } from "http";
import pinoHttp from "pino-http";
import { logger } from "../lib/logger.js";

/**
 * Middleware de logging HTTP con correlación de requestId.
 * Usa el requestId generado por el middleware requestIdMiddleware (res.locals.requestId)
 * o reusa el que venga del cliente en 'x-request-id'.
 */
export const httpLogger = (pinoHttp as any)({
  logger,

  // Genera o reutiliza el requestId
  genReqId: (req: IncomingMessage, res: ServerResponse) => {
    // Si nuestro middleware ya generó uno, úsalo
    const existing = (res as any).locals?.requestId || req.headers["x-request-id"];
    if (existing) return String(existing);

    // Si no existe, generamos uno aleatorio (fallback)
    return Math.random().toString(36).slice(2);
  },

  // Mensaje para peticiones exitosas
  customSuccessMessage: function (req: IncomingMessage, res: ServerResponse) {
    return `✅ ${req.method} ${req.url} -> ${res.statusCode}`;
  },

  // Mensaje para peticiones con error
  customErrorMessage: function (req: IncomingMessage, res: ServerResponse, err: Error) {
    return `❌ ${req.method} ${req.url} -> ${res.statusCode} (${err.message})`;
  },

  // Nivel de log según el tipo de respuesta
  customLogLevel: function (_req: IncomingMessage, res: ServerResponse, err?: Error) {
    if (err || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "warn";
    return "info";
  },

  // Serializadores personalizados (para limpiar el log)
  serializers: {
    req(req: IncomingMessage & { id?: string | number; ip?: string }) {
      return {
        id: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
      };
    },
    res(res: ServerResponse) {
      return {
        statusCode: res.statusCode,
      };
    },
  },
});
