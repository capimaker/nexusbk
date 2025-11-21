import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { createComment, getCommentsByPost, deleteComment } from "./comment.controller.js";

const r = Router();

r.post("/:postId/comments", authRequired, createComment);
r.get("/:postId/comments", getCommentsByPost);
r.delete("/:commentId", authRequired, deleteComment);

export default r;
