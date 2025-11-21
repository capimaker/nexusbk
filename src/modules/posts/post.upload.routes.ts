import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { upload, uploadBufferToCloudinary } from "../../lib/uploader.js";
import { Post } from "../../db/models/Post.js";

const r = Router();

/** POST /posts/:id/image  (form-data: file=<image>) */
r.post("/:id/image", authRequired, upload.single("file"), async (req, res, next) => {
  try {
    const userId = (req as any).user?.id;
    const id = Number(req.params.id);
    if (!id || Number.isNaN(id)) return res.status(400).json({ error: "id inválido" });
    if (!req.file) return res.status(400).json({ error: "Falta 'file' en form-data" });

    const post = await Post.findByPk(id);
    if (!post) return res.status(404).json({ error: "Post no encontrado" });
    if (post.userId !== userId) return res.status(403).json({ error: "No eres el autor" });

    const { buffer } = req.file;
    const uploaded = await uploadBufferToCloudinary(buffer, {
      folder: "nexus/posts",
      overwritePublicId: post.imagePublicId || null, // borra anterior si existía
      width: 1600, height: 1600, crop: "limit",
      format: "webp", // opcional: normaliza a webp
    });

    post.imageUrl = uploaded.url;
    post.imagePublicId = uploaded.public_id;
    await post.save();

    return res.json({ ok: true, imageUrl: post.imageUrl });
  } catch (err) {
    next(err);
  }
});

export default r;
