import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import models from "../../db/models/index.js";
import { User } from "../../db/models/User.js";
import { Profile } from "../../db/models/Profile.js";
import { EmailToken } from "../../db/models/EmailToken.js";
import { randomToken, sha256Hex } from "../../lib/tokens.js";
import { sendMail } from "../../lib/mailer.js";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret";
const APP_URL = process.env.APP_URL || "http://localhost:4000";

export const AuthService = {
  async register({ email, password, username }: { email: string; password: string; username: string; }) {
    const exists = await User.findOne({ where: { email } });
    if (exists) throw new Error("Email ya registrado");

    const existsUsername = await Profile.findOne({ where: { username } });
    if (existsUsername) throw new Error("Username no disponible");

    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password_hash: hash, role: "USER", confirmed: false });
    await Profile.create({ userId: user.id, username });

    await sendVerifyEmail(user.id, email);

    return { id: user.id, email, username, confirmed: user.confirmed };
  },

  async login({ email, password }: { email: string; password: string; }) {
    const user = await User.findOne({
      where: { email },
      include: [{ model: models.Profile, as: "profile", attributes: ["username"] }]
    });
    if (!user) throw new Error("Credenciales inválidas");

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) throw new Error("Credenciales inválidas");

    const token = jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

    return {
      token,
      user: { id: user.id, email: user.email, username: user.profile?.username, confirmed: user.confirmed }
    };
  },

  async verifyEmail(tokenRaw: string) {
    const tokenHash = sha256Hex(tokenRaw);
    const row = await EmailToken.findOne({ where: { tokenHash, kind: "VERIFY", usedAt: null } });
    if (!row) throw new Error("Token inválido");
    if (row.expiresAt.getTime() < Date.now()) throw new Error("Token expirado");

    const user = await User.findByPk(row.userId);
    if (!user) throw new Error("Usuario no encontrado");

    user.confirmed = true;
    await user.save();

    row.usedAt = new Date();
    await row.save();

    return { ok: true, confirmed: true };
  },

  async requestPasswordReset(email: string) {
    const user = await User.findOne({ where: { email } });
    if (!user) return { ok: true }; // no filtrar existencia
    await sendResetEmail(user.id, email);
    return { ok: true };
  },

  async resetPassword(tokenRaw: string, newPassword: string) {
    const tokenHash = sha256Hex(tokenRaw);
    const row = await EmailToken.findOne({ where: { tokenHash, kind: "RESET", usedAt: null } });
    if (!row) throw new Error("Token inválido");
    if (row.expiresAt.getTime() < Date.now()) throw new Error("Token expirado");

    const user = await User.findByPk(row.userId);
    if (!user) throw new Error("Usuario no encontrado");

    user.password_hash = await bcrypt.hash(newPassword, 10);
    await user.save();

    row.usedAt = new Date();
    await row.save();

    return { ok: true };
  },
};

/* ===== Helpers internos ===== */

async function sendVerifyEmail(userId: number, to: string) {
  const raw = randomToken();
  const tokenHash = sha256Hex(raw);
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

  await EmailToken.create({ userId, tokenHash, kind: "VERIFY", expiresAt });

  const url = `${APP_URL}/auth/verify?token=${encodeURIComponent(raw)}`;
  await sendMail({
    to,
    subject: "Verifica tu email en Nexus",
    html: `<p>Hola,</p><p>Confirma tu cuenta aquí:</p><p><a href="${url}">${url}</a></p><p>Caduca en 24 horas.</p>`,
    text: `Confirma tu cuenta: ${url}`,
  });
}

async function sendResetEmail(userId: number, to: string) {
  const raw = randomToken();
  const tokenHash = sha256Hex(raw);
  const expiresAt = new Date(Date.now() + 20 * 60 * 1000); // 20 min

  await EmailToken.create({ userId, tokenHash, kind: "RESET", expiresAt });

  const url = `${APP_URL}/auth/reset?token=${encodeURIComponent(raw)}`;
  await sendMail({
    to,
    subject: "Recupera tu contraseña en Nexus",
    html: `<p>Hola,</p><p>Resetea tu contraseña:</p><p><a href="${url}">${url}</a></p><p>Caduca en 20 minutos.</p>`,
    text: `Reset de contraseña: ${url}`,
  });
}
