import crypto from "node:crypto";

export function randomToken(): string {
  return crypto.randomBytes(32).toString("base64url");
}

export function sha256Hex(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex");
}
