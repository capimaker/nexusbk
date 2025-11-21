import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";

export function authRequired(req: Request, res: Response, next: NextFunction) {
  const h = req.headers.authorization || "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Token requerido" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as unknown as { sub: number; role: "USER" | "ADMIN"; email?: string };
    (req as any).user = {  id: decoded.sub, role: decoded.role, email: decoded.email, };
    next();
  } catch {
    return res.status(401).json({ error: "Token inválido" });
  }
}
