import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { likePost, unlikePost, getPostLikes, getMyLikeStatus } from "./like.controller.js";

const r = Router();

r.post("/:postId", authRequired, likePost);        // like
r.delete("/:postId", authRequired, unlikePost);    // unlike
r.get("/:postId", getPostLikes);                   // contar + listar (básico)
r.get("/:postId/me", authRequired, getMyLikeStatus); // si yo lo likeé

export default r;
