import type { Request, Response, NextFunction } from "express";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const user = (req as any).user;
  
  if (!user) {
    return res.status(401).json({ error: "Token requerido" });
  }

  if (user.role !== "ADMIN") {
    return res.status(403).json({ error: "No autorizado (se requiere ADMIN)" });
  }

  next();
}
