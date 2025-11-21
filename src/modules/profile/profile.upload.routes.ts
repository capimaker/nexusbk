import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { upload, uploadBufferToCloudinary } from "../../lib/uploader.js";
import { Profile } from "../../db/models/Profile.js";

const r = Router();

/** POST /profile/avatar (form-data: file=<image>) */
r.post("/avatar", authRequired, upload.single("file"), async (req, res, next) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ error: "Token requerido" });
    if (!req.file) return res.status(400).json({ error: "Falta 'file' en form-data" });

    const profile = await Profile.findOne({ where: { userId } });
    if (!profile) return res.status(404).json({ error: "Profile no encontrado" });

    const { buffer } = req.file;
    const uploaded = await uploadBufferToCloudinary(buffer, {
      folder: "nexus/avatars",
      overwritePublicId: profile.avatarPublicId || null,
      width: 512, height: 512, crop: "limit",
      format: "webp",
    });

    profile.avatarUrl = uploaded.url;
    profile.avatarPublicId = uploaded.public_id;
    await profile.save();

    return res.json({ ok: true, avatarUrl: profile.avatarUrl });
  } catch (err) {
    next(err);
  }
});

export default r;
