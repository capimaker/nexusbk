import type { Request, Response } from "express";
import { Op, literal } from "sequelize";
import models from "../../db/models/index.js";

/**
 * Crea un post
 * body: { content: string, imageUrl?: string }
 */
export async function createPost(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: "Token requerido" });

  const { content, imageUrl } = req.body || {};
  if (!content || typeof content !== "string" || !content.trim()) {
    return res.status(400).json({ error: "content es requerido" });
  }

  const post = await models.Post.create({
    userId,
    content: content.trim(),
    imageUrl: imageUrl ?? null,
  });

  return res.status(201).json({ id: post.id, content: post.content, imageUrl: post.imageUrl });
}

/** Obtener un post por id (incluye likeCount y likedByMe) */
export async function getPost(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const meId = (req as any).user?.id ?? 0;

  const post = await models.Post.findOne({
    where: { id },
    attributes: {
      include: [
        [literal(`(SELECT COUNT(*) FROM "likes" AS l WHERE l."post_id" = "Post"."id")`), "likeCount"],
        [literal(`EXISTS (SELECT 1 FROM "likes" AS l WHERE l."post_id" = "Post"."id" AND l."user_id" = ${meId})`), "likedByMe"],
        [literal(`(SELECT COUNT(*) FROM "comments" AS c WHERE c."post_id" = "Post"."id")`), "commentCount"],
      ],
    },
    include: [
      {
        model: models.User,
        as: "author",
        attributes: ["id", "email"],
        include: [{ model: models.Profile, as: "profile", attributes: ["username", "avatarUrl"] }],
      },
    ],
  });

  if (!post) return res.status(404).json({ error: "Post no encontrado" });
  return res.json(post);
}

/** Borrar post (solo autor) */
export async function deletePost(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  const id = Number(req.params.id);
  if (!userId) return res.status(401).json({ error: "Token requerido" });
  if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });

  const post = await models.Post.findByPk(id);
  if (!post) return res.status(404).json({ error: "Post no encontrado" });
  if (post.userId !== userId) return res.status(403).json({ error: "No eres el autor" });

  await post.destroy();
  return res.json({ ok: true });
}

/**
 * Feed del usuario logueado (posts de la gente a la que sigo, más los míos)
 * Paginación keyset: /posts/feed/me?limit=10&cursorCreatedAt=ISO&cursorId=123
 * Orden: createdAt DESC, id DESC
 */
export async function getFeed(req: Request, res: Response) {
  const userId = (req as any).user?.id;
  if (!userId) return res.status(401).json({ error: "Token requerido" });

  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50);
  const cursorCreatedAt = req.query.cursorCreatedAt ? new Date(String(req.query.cursorCreatedAt)) : null;
  const cursorId = req.query.cursorId ? Number(req.query.cursorId) : null;

  // IDs a los que sigo
  const rows = await models.Follow.findAll({ attributes: ["followingId"], where: { followerId: userId } });
  const followingIds = rows.map((r) => r.getDataValue("followingId"));

  // Autores permitidos en feed: a quienes sigo + yo mismo
  const authors = [...new Set<number>([userId, ...followingIds])];

  // Filtro keyset: (createdAt,id) < (cursorCreatedAt,cursorId) en orden DESC
  const whereKeyset =
    cursorCreatedAt && cursorId
      ? {
          [Op.or]: [
            { createdAt: { [Op.lt]: cursorCreatedAt } },
            { createdAt: cursorCreatedAt, id: { [Op.lt]: cursorId } },
          ],
        }
      : {};

  const posts = await models.Post.findAll({
    where: { userId: { [Op.in]: authors }, ...whereKeyset },
    attributes: {
      include: [
        [literal(`(SELECT COUNT(*) FROM "likes" AS l WHERE l."post_id" = "Post"."id")`), "likeCount"],
        [literal(`EXISTS (SELECT 1 FROM "likes" AS l WHERE l."post_id" = "Post"."id" AND l."user_id" = ${userId})`), "likedByMe"],
        [literal(`(SELECT COUNT(*) FROM "comments" AS c WHERE c."post_id" = "Post"."id")`), "commentCount"],
      ],
    },
    include: [
      {
        model: models.User,
        as: "author",
        attributes: ["id", "email"],
        include: [{ model: models.Profile, as: "profile", attributes: ["username", "avatarUrl"] }],
      },
    ],
    order: [
      ["createdAt", "DESC"],
      ["id", "DESC"],
    ],
    limit: limit + 1, // para saber si hay "next page"
  });

  // Construimos nextCursor si hay más
  let nextCursor: { cursorCreatedAt: string; cursorId: number } | null = null;
  if (posts.length > limit) {
    const last = posts[limit - 1]!;
    nextCursor = {
      cursorCreatedAt: (last.getDataValue("createdAt") as Date).toISOString(),
      cursorId: last.getDataValue("id") as number,
    };
  }

  return res.json({
    count: Math.min(posts.length, limit),
    nextCursor,
    posts: posts.slice(0, limit),
  });
}
