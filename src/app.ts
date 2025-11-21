import express from "express";
import cors from "cors";
import helmet from "helmet";
import multer from "multer";

import { requestIdMiddleware } from "./middleware/requestId.js";
import { httpLogger } from "./middleware/httpLogger.js";
import { generalLimiter, authLimiter, uploadLimiterByUser } from "./middleware/rateLimiters.js";
import { securityMiddlewares } from "./middleware/security.js";
import { toMulterErrorResponse } from "./lib/uploader.js";

import authRoutes from "./modules/auth/auth.routes.js";
import followRoutes from "./modules/follow/follow.routes.js";
import postRoutes from "./modules/posts/post.routes.js";
import likeRoutes from "./modules/likes/like.routes.js";
import commentRoutes from "./modules/comments/comment.routes.js";
import postUploadRoutes from "./modules/posts/post.upload.routes.js";
import profileUploadRoutes from "./modules/profile/profile.upload.routes.js";
import adminRoutes from "./modules/admin/admin.routes.js";

// Si ya tienes ui.ts con mountSwagger, úsalo:
import { mountSwagger } from "./docs/ui.js";
// Si prefieres montarlo aquí directamente, comenta la línea de arriba y usa lo que te pasé antes.

const app = express();

/* ===== Base / Seguridad ===== */
app.set("trust proxy", 0);           // dev local seguro
app.use(requestIdMiddleware);
app.use(httpLogger);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(helmet());

// Middlewares de endurecimiento propios (si devuelven un array)
for (const m of securityMiddlewares()) app.use(m);

/* ===== Swagger ===== */
mountSwagger(app); // expone /api-docs y /openapi.json (si lo pusiste en ui.ts)

/* ===== Rate limiting general (una sola vez, antes de las rutas) ===== */
app.use(generalLimiter);

/* ===== Health ===== */
app.get("/health", (_req, res) => res.json({ ok: true }));

/* ===== Rutas con limiters específicos ===== */
// Auth: limiter antes del router
app.use("/auth", authLimiter, authRoutes);

// Follow / Likes / Posts / Comments (sin limiters adicionales)
app.use("/follow", followRoutes);
app.use("/likes", likeRoutes);
app.use("/posts", postRoutes);
app.use("/posts", commentRoutes);

// Uploads: poner el limiter por usuario ANTES del router
app.use("/posts", uploadLimiterByUser, postUploadRoutes);
app.use("/profile", uploadLimiterByUser, profileUploadRoutes);

// Admin (requiere auth/rol en sus propios routers o middlewares)
app.use("/admin", adminRoutes);

/* ===== Error handler ===== */
app.use((err: any, _req: any, res: any, _next: any) => {
  // Errores de multer (tamaño, tipo mime, etc.)
  if (
    err instanceof multer.MulterError ||
    (err?.message && /Solo se permiten imágenes/i.test(err.message))
  ) {
    const { status, body } = toMulterErrorResponse(err);
    return res.status(status).json(body);
  }
  console.error("❌", err);
  res.status(err.status || 500).json({ error: err.message || "Internal error" });
});

export default app;
