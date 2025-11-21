import type { Request, Response } from "express";
import models from "../../db/models/index.js";
import { Op } from "sequelize";

export async function followUser(req: Request, res: Response) {
  const followerId = (req as any).user?.id;
  const targetId = Number(req.params.userId);

  if (!followerId) return res.status(401).json({ error: "Token requerido" });
  if (!targetId || Number.isNaN(targetId)) return res.status(400).json({ error: "userId inválido" });
  if (followerId === targetId) return res.status(400).json({ error: "No puedes seguirte a ti mismo" });

  const target = await models.User.findByPk(targetId);
  if (!target) return res.status(404).json({ error: "Usuario a seguir no existe" });

  try {
    await models.Follow.create({ followerId, followingId: targetId });
    return res.status(201).json({ ok: true });
  } catch (err: any) {
    // Si ya existía, la UNIQUE salta
    if (err?.name === "SequelizeUniqueConstraintError") {
      return res.status(200).json({ ok: true, note: "Ya lo seguías" });
    }
    return res.status(500).json({ error: "No se pudo seguir", detail: err.message });
  }
}

export async function unfollowUser(req: Request, res: Response) {
  const followerId = (req as any).user?.id;
  const targetId = Number(req.params.userId);

  if (!followerId) return res.status(401).json({ error: "Token requerido" });
  if (!targetId || Number.isNaN(targetId)) return res.status(400).json({ error: "userId inválido" });
  if (followerId === targetId) return res.status(400).json({ error: "No puedes dejarte de seguir a ti mismo" });

  const deleted = await models.Follow.destroy({ where: { followerId, followingId: targetId } });
  return res.json({ ok: true, removed: deleted > 0 });
}

export async function getFollowers(req: Request, res: Response) {
  const userId = Number(req.params.userId);
  if (!userId || Number.isNaN(userId)) return res.status(400).json({ error: "userId inválido" });

  const followers = await models.User.findAll({
    attributes: ["id", "email"],
    include: [{
      model: models.User,
      as: "followings", // ojo: followings = usuarios a los que SIGO, pero al revés consultamos followers con through.where
      through: { attributes: [], where: { followingId: userId } },
      attributes: []
    }]
  });

  // Alternativa más directa:
  // const followers = await models.Follow.findAll({ where: { followingId: userId }, include: [{ model: models.User, as: "follower" }] });

  return res.json({ count: followers.length, followers });
}

export async function getFollowing(req: Request, res: Response) {
  const userId = Number(req.params.userId);
  if (!userId || Number.isNaN(userId)) return res.status(400).json({ error: "userId inválido" });

  const following = await models.User.findAll({
    attributes: ["id", "email"],
    include: [{
      model: models.User,
      as: "followings", // usuarios a los que userId sigue
      through: { attributes: [], where: { followerId: userId } },
      attributes: ["id", "email"]
    }]
  });

  // El array vendrá con un único elemento (el propio userId) y su include; para simplificar, puedes montar una consulta alternativa:
  // const rows = await models.Follow.findAll({ where: { followerId: userId }, include: [{ model: models.User, as: "following" }] });

  return res.json({ following });
}
