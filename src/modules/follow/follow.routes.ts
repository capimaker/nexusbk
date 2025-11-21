import { Router } from "express";
import { authRequired } from "../../middleware/auth.js";
import { followUser, unfollowUser, getFollowers, getFollowing } from "./follow.controller.js";

const r = Router();

// Seguir / dejar de seguir
r.post("/:userId", authRequired, followUser);
r.delete("/:userId", authRequired, unfollowUser);

// Listados
r.get("/followers/:userId", getFollowers);
r.get("/following/:userId", getFollowing);

export default r;
