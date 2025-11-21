// src/modules/admin/admin.routes.ts
import express, { type Request, type Response } from "express";
import { z } from "zod";
import { authRequired } from "../../middleware/auth.js";
import { requireRole } from "../../middleware/requireRole.js";
import { User } from "../../db/models/User.js";
import { Post } from "../../db/models/Post.js";
import { Op } from "sequelize";

const router = express.Router();

// Todas las rutas de admin: requieren token + rol ADMIN
router.use(authRequired, requireRole("ADMIN"));

/**
 * DELETE /admin/users/:id
 * - Borra un usuario (soft delete si el modelo tiene paranoid: true)
 */
router.delete("/users/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

  await user.destroy();
  return res.json({ ok: true });
});

/**
 * PATCH /admin/users/:id/role
 * - Cambia el rol de un usuario (USER|ADMIN)
 */
const roleSchema = z.object({ role: z.enum(["USER", "ADMIN"]) });

router.patch("/users/:id/role", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const parsed = roleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Rol inválido. Usa USER o ADMIN." });

  const user = await User.findByPk(id);
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

  user.role = parsed.data.role;
  await user.save();

  return res.json({ ok: true, id: user.id, role: user.role });
});

/**
 * DELETE /admin/posts/:id
 * - Borra un post (moderación; soft delete si paranoid: true)
 */
router.delete("/posts/:id", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const post = await Post.findByPk(id);
  if (!post) return res.status(404).json({ error: "Post no encontrado" });

  await post.destroy();
  return res.json({ ok: true });
});

/* -------- Ban / Unban (requiere columna users.banned boolean) -------- */

router.post("/users/:id/ban", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const user = await User.findByPk(id, { paranoid: false });
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

  (user as any).banned = true;
  await user.save();

  return res.json({ ok: true, id: user.id, banned: (user as any).banned });
});

router.delete("/users/:id/ban", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const user = await User.findByPk(id, { paranoid: false });
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });

  (user as any).banned = false;
  await user.save();

  return res.json({ ok: true, id: user.id, banned: (user as any).banned });
});

/* -------- Restore (soft delete) -------- */

router.patch("/users/:id/restore", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const user = await User.findByPk(id, { paranoid: false });
  if (!user) return res.status(404).json({ error: "Usuario no encontrado" });
  if (!(user as any).deletedAt) return res.status(400).json({ error: "El usuario no está borrado" });

  await user.restore();
  return res.json({ ok: true, id: user.id });
});

router.patch("/posts/:id/restore", async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const post = await Post.findByPk(id, { paranoid: false });
  if (!post) return res.status(404).json({ error: "Post no encontrado" });
  if (!(post as any).deletedAt) return res.status(400).json({ error: "El post no está borrado" });

  await post.restore();
  return res.json({ ok: true, id: post.id });
});

/* -------- Listados con filtros de borrados -------- */

// GET /admin/users?includeDeleted=true | ?onlyDeleted=true
router.get("/users", async (req: Request, res: Response) => {
  const includeDeleted = String(req.query.includeDeleted || "") === "true";
  const onlyDeleted = String(req.query.onlyDeleted || "") === "true";

  const paranoid = onlyDeleted ? false : !includeDeleted;
  const where: any = {};

  if (onlyDeleted) {
    // Solo los soft-deleted
    where.deletedAt = { [Op.not]: null };
  }

  const users = await User.findAll({ where, paranoid });
  return res.json({ count: users.length, users });
});

// GET /admin/posts?includeDeleted=true | ?onlyDeleted=true
router.get("/posts", async (req: Request, res: Response) => {
  const includeDeleted = String(req.query.includeDeleted || "") === "true";
  const onlyDeleted = String(req.query.onlyDeleted || "") === "true";

  const paranoid = onlyDeleted ? false : !includeDeleted;
  const where: any = {};

  if (onlyDeleted) {
    where.deletedAt = { [Op.not]: null };
  }

  const posts = await Post.findAll({ where, paranoid });
  return res.json({ count: posts.length, posts });
});

export default router;
