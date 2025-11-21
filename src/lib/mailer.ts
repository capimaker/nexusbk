import nodemailer from "nodemailer";

const SMTP_URL = process.env.SMTP_URL; // opcional en dev
const EMAIL_FROM = process.env.EMAIL_FROM || "Nexus <no-reply@nexus.local>";

const transport = SMTP_URL
  ? nodemailer.createTransport(SMTP_URL)
  : nodemailer.createTransport({ jsonTransport: true });

export async function sendMail(opts: {
  to: string;
  subject: string;
  html: string;
  text?: string;
}) {
  const info = await transport.sendMail({ from: EMAIL_FROM, ...opts });

  // En modo desarrollo, mostramos el contenido del email por consola
  if ((transport as any).options.jsonTransport) {
    console.log("📧 [DEV] Email JSON:", JSON.stringify(info.message, null, 2));
  } else {
    console.log("📧 Email enviado:", info.messageId);
  }

  return info;
}
