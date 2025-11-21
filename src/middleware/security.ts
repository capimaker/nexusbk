import helmet from "helmet";
import hpp from "hpp";
import cors, { type CorsOptionsDelegate } from "cors";

const isProd = process.env.NODE_ENV === "production";

/** CORS dinámico por lista blanca desde .env */
const allowlist = (process.env.FRONTEND_ORIGINS ?? "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

const corsOptions: CorsOptionsDelegate = (req, callback) => {
  const origin = req.headers.origin || "";
  if (!origin) return callback(null, { origin: false }); // requests sin origin (Postman) -> deshabilita CORS (no hace falta)
  const allowed = allowlist.includes(origin);
  callback(null, {
    origin: allowed,
    credentials: true, // por si luego usas cookies seguras en panel admin
    methods: ["GET","HEAD","POST","PUT","PATCH","DELETE","OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    exposedHeaders: ["Content-Range", "X-Request-Id"],
    maxAge: 600,
  });
};

/** Helmet afinado + CSP */
function helmetMiddleware() {
  // Dominios externos que usas (Cloudinary para imágenes)
  const imgSrc = [
    "'self'",
    "data:",
    "blob:",
    "https://res.cloudinary.com",
  ];

  return helmet({
    // Políticas individuales útiles:
    referrerPolicy: { policy: "no-referrer" },
    crossOriginOpenerPolicy: { policy: "same-origin" },
    crossOriginResourcePolicy: { policy: "same-origin" }, // si sirves imágenes desde tu dominio
    xssFilter: true as any, // compat

    // CSP (reportOnly en dev para no romper nada mientras pruebas)
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        "default-src": ["'self'"],
        "script-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'"], // si tu frontend inlinea estilos
        "img-src": imgSrc,
        "font-src": ["'self'", "data:"],
        "connect-src": ["'self'", ...allowlist], // peticiones XHR/WS hacia tu API (si front y back separados)
        "frame-ancestors": ["'none'"], // protege contra clickjacking
        "object-src": ["'none'"],
        "base-uri": ["'self'"],
        // si quieres recibir reports (opcional):
        // "report-uri": ["https://tu-endpoint-de-reportes"],
      },
      reportOnly: !isProd,
    },
  });
}

/** HPP: evita contaminación de parámetros (e.g. ?role=USER&role=ADMIN) */
function hppMiddleware() {
  return hpp({
    // Puedes permitir duplicados en claves concretas si te hace falta:
    // checkBody: true, checkQuery: true, whitelist: ['tags']
  });
}

/** Export: paquete listo para montar en app.ts */
export function securityMiddlewares() {
  return [
    cors(corsOptions),
    helmetMiddleware(),
    hppMiddleware(),
  ];
}
