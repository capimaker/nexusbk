
// Evita conflictos de ámbito global
export {};

declare global {
  namespace Express {
    /*
      Propiedades personalizadas en Request
     `user`: datos del usuario autenticado (añadidos por el middleware JWT)
    */
    interface Request {
      user?: {
        id: number;
        role: "USER" | "ADMIN";
        email?: string;
      };
    }

    /*
      Propiedades personalizadas en Response.locals
       `requestId`: identificador único de cada request
       `user`: datos del usuario (opcional, útil para logs o middlewares)
     */
    interface Response {
      locals: {
        requestId?: string;
        user?: {
          id: number;
          role: "USER" | "ADMIN";
          email?: string;
        };
      };
    }
  }
}
