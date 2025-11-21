import multer from "multer";
import { v4 as uuid } from "uuid";
import { cloudinary } from "./cloudinary.js";

/** Tipos MIME permitidos (estrictos) */
const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp"];

/** Tamaño máximo por archivo: 5MB */
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/** Multer en memoria con filtros estrictos */
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME.includes(file.mimetype)) {
      return cb(new Error("Solo se permiten imágenes JPG, PNG o WEBP"));
    }
    cb(null, true);
  },
});

/** Opciones de transformación recomendadas */
type UploadOptions = {
  folder: string;                 // p.ej. "nexus/posts" | "nexus/avatars"
  overwritePublicId?: string|null; // si pasas un public_id viejo, primero lo borra
  width?: number;                 // límite ancho
  height?: number;                // límite alto
  crop?: "limit"|"fill"|"fit"|"thumb"|"scale"|"crop";
  format?: "jpg"|"png"|"webp";    // Cloudinary puede convertir
};

/** Sube un buffer a Cloudinary con transform y devuelve URL + public_id */
export async function uploadBufferToCloudinary(
  buffer: Buffer,
  {
    folder,
    overwritePublicId = null,
    width = 1080,
    height = 1080,
    crop = "limit",
    format, // si quieres forzar formato final (p.ej. webp)
  }: UploadOptions
): Promise<{ url: string; public_id: string }> {

  // Si hay una imagen anterior, la borramos (best-effort)
  if (overwritePublicId) {
    try {
      await cloudinary.uploader.destroy(overwritePublicId);
    } catch {
      // silencioso: si falla el borrado, no bloqueamos la subida nueva
    }
  }

  const publicId = `${folder}/${uuid()}`;

  return await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        public_id: publicId,             // establecemos nuestro id (útil para borrar luego)
        folder,                          // redundante, pero OK
        resource_type: "image",
        secure: true,
        transformation: [
          { width, height, crop },       // limita dimensiones
          ...(format ? [{ fetch_format: format }] : []),
        ],
      },
      (err, result) => {
        if (err || !result) return reject(err || new Error("Upload failed"));
        resolve({ url: result.secure_url, public_id: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

/** Utilidad para traducir errores de Multer a respuestas amigables */
export function toMulterErrorResponse(err: any) {
  // @ts-ignore: MulterError code string
  if (err?.name === "MulterError") {
    // @ts-ignore
    if (err.code === "LIMIT_FILE_SIZE") {
      return { status: 413, body: { error: "Archivo demasiado grande (máx 5MB)" } };
    }
    return { status: 400, body: { error: `Error de subida: ${err.code || "MulterError"}` } };
  }
  // Errores de fileFilter
  if (err instanceof Error && /Solo se permiten imágenes/i.test(err.message)) {
    return { status: 400, body: { error: err.message } };
  }
  return { status: 500, body: { error: "Error al subir archivo" } };
}
