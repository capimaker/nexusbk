import type { Request, Response } from "express";
import models from "../../db/models/index.js";

export async function likePost(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const postId = Number(req.params.postId);
  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });

  const post = await models.Post.findByPk(postId);
  if (!post) return res.status(404).json({ error: "Post no encontrado" });

  try {
    await models.Like.create({ userId, postId });
    return res.status(201).json({ ok: true });
  } catch (err: any) {
    if (err?.name === "SequelizeUniqueConstraintError") {
      // ya estaba likeado: idempotente
      return res.status(200).json({ ok: true, note: "ya estaba likeado" });
    }
    return res.status(500).json({ error: "No se pudo dar like", detail: err.message });
  }
}

export async function unlikePost(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const postId = Number(req.params.postId);
  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });

  const removed = await models.Like.destroy({ where: { userId, postId } });
  return res.json({ ok: true, removed: removed > 0 });
}

export async function getPostLikes(req: Request, res: Response) {
  const postId = Number(req.params.postId);
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });

  const count = await models.Like.count({ where: { postId } });
  // (Opcional) listar últimos n usuarios que dieron like
  // const users = await models.Like.findAll({ where: { postId }, limit: 10, order: [["createdAt", "DESC"]] });

  return res.json({ postId, count });
}

export async function getMyLikeStatus(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const postId = Number(req.params.postId);
  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });

  const exists = await models.Like.findOne({ where: { userId, postId } });
  return res.json({ liked: !!exists });
}
