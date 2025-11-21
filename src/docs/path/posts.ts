/**
 * @openapi
 * /posts:
 *   post:
 *     tags: [Posts]
 *     summary: Crear post
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [content]
 *             properties:
 *               content: { type: string }
 *               imageUrl: { type: string, nullable: true }
 *     responses:
 *       201:
 *         description: Post creado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Post' }
 *       400:
 *         description: Error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 *
 * /posts/{id}:
 *   get:
 *     tags: [Posts]
 *     summary: Obtener un post por id (incluye autor y profile)
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Post' }
 *       404:
 *         description: No encontrado
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ApiError' }
 *
 * /posts/feed/me:
 *   get:
 *     tags: [Posts]
 *     summary: Feed del usuario (siguiendo + yo)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, minimum: 1, maximum: 50 }
 *       - in: query
 *         name: cursorCreatedAt
 *         schema: { type: string, format: date-time }
 *       - in: query
 *         name: cursorId
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: OK (paginación por cursor)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count: { type: integer }
 *                 nextCursor:
 *                   type: object
 *                   nullable: true
 *                   properties:
 *                     cursorCreatedAt: { type: string, format: date-time }
 *                     cursorId: { type: integer }
 *                 posts:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Post' }
 */
export {};
