import { Router } from "express";
import { register, login, me, deleteAccount, verifyEmail, requestReset, resetPassword } from "./auth.controller.js";
import { authRequired } from "../../middleware/auth.js";

const r = Router();

// Registro / login
r.post("/register", register);
r.post("/login", login);

// Ver perfil
r.get("/me", authRequired, me);

// Eliminar cuenta propia
r.delete("/me", authRequired, deleteAccount);

// Verificación de email (desde link)
r.get("/verify", verifyEmail);

// Solicitar reset de contraseña (envía email)
r.post("/request-reset", requestReset);

// Resetear contraseña con token
r.post("/reset", resetPassword);

export default r;
