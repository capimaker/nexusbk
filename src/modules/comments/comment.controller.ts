import type { Request, Response } from "express";
import models from "../../db/models/index.js";


/** Crear comentario en un post */
export async function createComment(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const postId = Number(req.params.postId);
  const { content } = req.body;

  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });
  if (!content || !content.trim()) return res.status(400).json({ error: "content requerido" });

  const post = await models.Post.findByPk(postId);
  if (!post) return res.status(404).json({ error: "Post no encontrado" });

  const comment = await models.Comment.create({
    userId,
    postId,
    content: content.trim(),
  });

  return res.status(201).json(comment);
}

/** Listar comentarios de un post */
export async function getCommentsByPost(req: Request, res: Response) {
  const postId = Number(req.params.postId);
  if (!postId || Number.isNaN(postId)) return res.status(400).json({ error: "postId inválido" });

  const comments = await models.Comment.findAll({
    where: { postId },
    include: [
      {
        model: models.User,
        as: "author",
        attributes: ["id", "email"],
        include: [{ model: models.Profile, as: "profile", attributes: ["username", "avatarUrl"] }],
      },
    ],
    order: [["createdat", "ASC"]],
  });

  return res.json({ count: comments.length, comments });
}

/** Borrar comentario (solo el autor) */
export async function deleteComment(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const commentId = Number(req.params.commentId);
  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!commentId || Number.isNaN(commentId)) return res.status(400).json({ error: "commentId inválido" });

  const comment = await models.Comment.findByPk(commentId);
  if (!comment) return res.status(404).json({ error: "Comentario no encontrado" });
  if (comment.userId !== userId) return res.status(403).json({ error: "No eres el autor" });

  await comment.destroy();
  return res.json({ ok: true });
}
