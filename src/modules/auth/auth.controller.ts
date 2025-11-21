import type { Request, Response } from "express";
import { z } from "zod";
import { AuthService } from "./auth.service.js";
import { User } from "../../db/models/User.js";

/* ===== Register ===== */
const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  username: z.string().min(3).max(30),
});

export async function register(req: Request, res: Response) {
  try {
    const data = registerSchema.parse(req.body);
    const result = await AuthService.register(data);
    return res.status(201).json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}

/* ===== Login ===== */
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export async function login(req: Request, res: Response) {
  try {
    const data = loginSchema.parse(req.body);
    const result = await AuthService.login(data);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}

/* ===== Me ===== */
export async function me(req: Request, res: Response) {
  const user = (req as any).user;
  return res.json({ user });
}

/* ===== Delete my account ===== */
export async function deleteAccount(req: Request, res: Response) {
  try {
    const user = (req as any).user;
    if (!user) return res.status(401).json({ error: "Token requerido" });

    const dbUser = await User.findByPk(user.id);
    if (!dbUser) return res.status(404).json({ error: "Usuario no encontrado" });

    await dbUser.destroy(); // soft delete si paranoid: true
    return res.json({ ok: true, message: "Cuenta eliminada correctamente" });
  } catch (err: any) {
    console.error("❌ Error al eliminar cuenta:", err);
    return res.status(500).json({ error: "Error interno al eliminar la cuenta" });
  }
}

/* ===== Verify email ===== */
export async function verifyEmail(req: Request, res: Response) {
  try {
    const token = String(req.query.token || "");
    if (!token) return res.status(400).json({ error: "Falta token" });

    const result = await AuthService.verifyEmail(token);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}

/* ===== Request password reset ===== */
const requestResetSchema = z.object({ email: z.string().email() });

export async function requestReset(req: Request, res: Response) {
  try {
    const { email } = requestResetSchema.parse(req.body);
    const result = await AuthService.requestPasswordReset(email);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}

/* ===== Reset password ===== */
const resetSchema = z.object({ token: z.string().min(1), password: z.string().min(6) });

export async function resetPassword(req: Request, res: Response) {
  try {
    const { token, password } = resetSchema.parse(req.body);
    const result = await AuthService.resetPassword(token, password);
    return res.json(result);
  } catch (err: any) {
    return res.status(400).json({ error: err.message });
  }
}
