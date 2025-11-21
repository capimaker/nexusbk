// src/docs/swagger.ts
import swaggerJSDoc from "swagger-jsdoc";

// Normaliza rutas en Windows a POSIX para los globs
const cwd = process.cwd().replace(/\\/g, "/");

// Seguimos escaneando por si luego añades JSDoc, pero no dependemos de ello
const apis = [
  `${cwd}/src/docs/paths/*.ts`,
  `${cwd}/src/modules/**/*.routes.ts`,
  `${cwd}/src/modules/**/*.controller.ts`,
];

// 1) Spec base
export const swaggerSpec = swaggerJSDoc({
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Nexus API",
      version: "1.0.0",
      description: "API de la red social Nexus (gamers / manga / series).",
    },
    servers: [{ url: "http://localhost:4000", description: "Local" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
      schemas: {
        ApiError: { type: "object", properties: { error: { type: "string" } } },
        User: {
          type: "object",
          properties: {
            id: { type: "integer" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["USER", "ADMIN"] },
            confirmed: { type: "boolean" },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
          },
        },
        Profile: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            username: { type: "string" },
            avatarUrl: { type: "string", nullable: true },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
          },
        },
        Post: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            content: { type: "string" },
            imageUrl: { type: "string", nullable: true },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
            // calculados opcionales:
            likeCount: { type: "integer" },
            likedByMe: { type: "boolean" },
            author: {
              type: "object",
              properties: {
                id: { type: "integer" },
                email: { type: "string" },
                profile: { $ref: "#/components/schemas/Profile" },
              },
            },
          },
        },
        Comment: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            postId: { type: "integer" },
            content: { type: "string" },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
          },
        },
        Like: {
          type: "object",
          properties: {
            id: { type: "integer" },
            userId: { type: "integer" },
            postId: { type: "integer" },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
          },
        },
        Follow: {
          type: "object",
          properties: {
            id: { type: "integer" },
            followerId: { type: "integer" },
            followingId: { type: "integer" },
            createdat: { type: "string", format: "date-time" },
            updatedat: { type: "string", format: "date-time" },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: "Auth", description: "Registro y login" },
      { name: "Posts", description: "Publicaciones" },
      { name: "Comments", description: "Comentarios" },
      { name: "Likes", description: "Likes de posts" },
      { name: "Follow", description: "Seguir/Dejar de seguir" },
      { name: "Users", description: "Usuarios y perfiles" },
      { name: "Admin", description: "Moderación" },
    ],
  },
  apis,
});

// 2) Paths manuales (Auth + Posts + Comments + Likes + Follow)
const manualPaths = {
  // ==== AUTH ====
  "/auth/register": {
    post: {
      tags: ["Auth"],
      summary: "Registro de usuario",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email", "password", "username"],
              properties: {
                email: { type: "string", format: "email" },
                password: { type: "string", minLength: 6 },
                username: { type: "string", minLength: 3, maxLength: 30 },
              },
            },
          },
        },
      },
      responses: {
        201: { description: "Usuario creado" },
        400: {
          description: "Error de validación",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Login (JWT)",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["email", "password"],
              properties: {
                email: { type: "string", format: "email" },
                password: { type: "string", minLength: 6 },
              },
            },
          },
        },
      },
      responses: {
        200: {
          description: "OK (devuelve token y user)",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  token: { type: "string" },
                  user: { $ref: "#/components/schemas/User" },
                },
              },
            },
          },
        },
        400: {
          description: "Credenciales inválidas",
          content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } },
        },
      },
    },
  },

  // ==== POSTS ====
  "/posts": {
    post: {
      tags: ["Posts"],
      summary: "Crear post",
      security: [{ bearerAuth: [] }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["content"],
              properties: {
                content: { type: "string" },
                imageUrl: { type: "string", nullable: true },
              },
            },
          },
        },
      },
      responses: {
        201: { description: "Post creado", content: { "application/json": { schema: { $ref: "#/components/schemas/Post" } } } },
        400: { description: "Error de validación", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        401: { description: "Token requerido" },
      },
    },
  },
  "/posts/{id}": {
    get: {
      tags: ["Posts"],
      summary: "Obtener un post por id (incluye autor y profile)",
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "OK", content: { "application/json": { schema: { $ref: "#/components/schemas/Post" } } } },
        404: { description: "No encontrado", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
      },
    },
  },
  "/posts/feed/me": {
    get: {
      tags: ["Posts"],
      summary: "Feed del usuario (siguiendo + yo) con paginación por cursor",
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: "query", name: "limit", schema: { type: "integer", default: 10, minimum: 1, maximum: 50 } },
        { in: "query", name: "cursorCreatedAt", schema: { type: "string", format: "date-time" } },
        { in: "query", name: "cursorId", schema: { type: "integer" } },
      ],
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  count: { type: "integer" },
                  nextCursor: {
                    type: "object",
                    nullable: true,
                    properties: {
                      cursorCreatedAt: { type: "string", format: "date-time" },
                      cursorId: { type: "integer" },
                    },
                  },
                  posts: { type: "array", items: { $ref: "#/components/schemas/Post" } },
                },
              },
            },
          },
        },
        401: { description: "Token requerido" },
      },
    },
  },

  // ==== COMMENTS ====
  "/posts/{postId}/comments": {
    post: {
      tags: ["Comments"],
      summary: "Crear comentario en un post",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "postId", required: true, schema: { type: "integer" } }],
      requestBody: {
        required: true,
        content: { "application/json": { schema: { type: "object", required: ["content"], properties: { content: { type: "string" } } } } },
      },
      responses: {
        201: { description: "Comentario creado", content: { "application/json": { schema: { $ref: "#/components/schemas/Comment" } } } },
        400: { description: "Error de validación", content: { "application/json": { schema: { $ref: "#/components/schemas/ApiError" } } } },
        401: { description: "Token requerido" },
        404: { description: "Post no encontrado" },
      },
    },
    get: {
      tags: ["Comments"],
      summary: "Listar comentarios de un post",
      parameters: [{ in: "path", name: "postId", required: true, schema: { type: "integer" } }],
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  count: { type: "integer" },
                  comments: { type: "array", items: { $ref: "#/components/schemas/Comment" } },
                },
              },
            },
          },
        },
        404: { description: "Post no encontrado" },
      },
    },
  },
  "/comments/{commentId}": {
    delete: {
      tags: ["Comments"],
      summary: "Borrar comentario (solo autor o admin)",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "commentId", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "OK" },
        401: { description: "Token requerido" },
        403: { description: "No eres el autor" },
        404: { description: "Comentario no encontrado" },
      },
    },
  },

  // ==== LIKES ====
  "/posts/{postId}/like": {
    post: {
      tags: ["Likes"],
      summary: "Dar like a un post",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "postId", required: true, schema: { type: "integer" } }],
      responses: {
        201: { description: "Like creado", content: { "application/json": { schema: { $ref: "#/components/schemas/Like" } } } },
        401: { description: "Token requerido" },
        404: { description: "Post no encontrado" },
      },
    },
    delete: {
      tags: ["Likes"],
      summary: "Quitar like de un post",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "postId", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Like eliminado" },
        401: { description: "Token requerido" },
        404: { description: "Like no encontrado" },
      },
    },
  },

  // ==== FOLLOW ====
  "/users/{id}/follow": {
    post: {
      tags: ["Follow"],
      summary: "Seguir a un usuario",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        201: { description: "Ahora sigues a este usuario", content: { "application/json": { schema: { $ref: "#/components/schemas/Follow" } } } },
        401: { description: "Token requerido" },
        404: { description: "Usuario no encontrado" },
      },
    },
    delete: {
      tags: ["Follow"],
      summary: "Dejar de seguir a un usuario",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Has dejado de seguir a este usuario" },
        401: { description: "Token requerido" },
        404: { description: "Relación follow no encontrada" },
      },
    },
  },
  "/users/{id}/followers": {
    get: {
      tags: ["Follow"],
      summary: "Listar seguidores de un usuario",
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  count: { type: "integer" },
                  users: { type: "array", items: { $ref: "#/components/schemas/User" } },
                },
              },
            },
          },
        },
      },
    },
  },
  "/users/{id}/following": {
    get: {
      tags: ["Follow"],
      summary: "Listar a quién sigue un usuario",
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  count: { type: "integer" },
                  users: { type: "array", items: { $ref: "#/components/schemas/User" } },
                },
              },
            },
          },
        },
      },
    },
  },
};

// 3) Paths de ADMIN
const adminPaths = {
  "/admin/users/{id}/ban": {
    post: {
      tags: ["Admin"],
      summary: "Banear a un usuario",
      description: "Requiere rol ADMIN",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Usuario baneado" },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
        404: { description: "Usuario no encontrado" },
      },
    },
    delete: {
      tags: ["Admin"],
      summary: "Quitar ban a un usuario",
      description: "Requiere rol ADMIN",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Ban eliminado" },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
        404: { description: "Usuario no encontrado" },
      },
    },
  },
  "/admin/users/{id}/role": {
    patch: {
      tags: ["Admin"],
      summary: "Cambiar rol de un usuario",
      description: "Requiere rol ADMIN",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              required: ["role"],
              properties: { role: { type: "string", enum: ["USER", "ADMIN"] } },
            },
            examples: {
              toAdmin: { summary: "Hacer ADMIN", value: { role: "ADMIN" } },
              toUser: { summary: "Hacer USER", value: { role: "USER" } },
            },
          },
        },
      },
      responses: {
        200: { description: "Rol actualizado" },
        400: { description: "Rol inválido" },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
        404: { description: "Usuario no encontrado" },
      },
    },
  },
  "/admin/posts/{id}": {
    delete: {
      tags: ["Admin"],
      summary: "Borrar un post",
      description: "Requiere rol ADMIN",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Post borrado" },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
        404: { description: "Post no encontrado" },
      },
    },
  },
  "/admin/users/{id}": {
    delete: {
      tags: ["Admin"],
      summary: "Borrar un usuario",
      description: "Requiere rol ADMIN. Elimina usuario y su contenido asociado.",
      security: [{ bearerAuth: [] }],
      parameters: [{ in: "path", name: "id", required: true, schema: { type: "integer" } }],
      responses: {
        200: { description: "Usuario borrado" },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
        404: { description: "Usuario no encontrado" },
      },
    },
  },
  "/admin/reports": {
    get: {
      tags: ["Admin"],
      summary: "Listar reportes de contenido",
      description: "Requiere rol ADMIN",
      security: [{ bearerAuth: [] }],
      parameters: [
        { in: "query", name: "status", schema: { type: "string", enum: ["OPEN", "RESOLVED"], default: "OPEN" } },
        { in: "query", name: "limit", schema: { type: "integer", default: 20, minimum: 1, maximum: 100 } },
        { in: "query", name: "cursor", schema: { type: "string" } },
      ],
      responses: {
        200: {
          description: "OK",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  count: { type: "integer" },
                  nextCursor: { type: "string", nullable: true },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        id: { type: "integer" },
                        postId: { type: "integer", nullable: true },
                        commentId: { type: "integer", nullable: true },
                        reporterUserId: { type: "integer" },
                        reason: { type: "string" },
                        status: { type: "string", enum: ["OPEN", "RESOLVED"] },
                        createdat: { type: "string", format: "date-time" },
                        updatedat: { type: "string", format: "date-time" },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        401: { description: "Token requerido" },
        403: { description: "No autorizado (se requiere ADMIN)" },
      },
    },
  },
};

// 4) Merge no destructivo de todos los bloques
(swaggerSpec as any).paths = {
  ...((swaggerSpec as any).paths || {}),
  ...manualPaths,
  ...adminPaths,
};
