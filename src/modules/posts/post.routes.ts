import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { createPost, getPost, deletePost, getFeed } from "./post.controller.js";

const r = Router();

// Crear / ver / borrar post
r.post("/", authRequired, createPost);
r.get("/:id", getPost);
r.delete("/:id", authRequired, deletePost);

// Feed (requiere login — necesitamos saber a quién sigues)
r.get("/feed/me", authRequired, getFeed);

export default r;
