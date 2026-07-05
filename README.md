# Nexus API

Production-grade REST API for a gaming social network. Built with Express 5 and TypeScript, designed with security, observability and maintainability as first-class concerns from day one.

---

## Tech Stack

| Layer         | Technology                                   |
| ------------- | -------------------------------------------- |
| Runtime       | Node.js + TypeScript                         |
| Framework     | Express 5                                    |
| Database      | PostgreSQL + Sequelize                       |
| Auth          | JWT + bcrypt                                 |
| Security      | Helmet, HPP, express-rate-limit, CORS        |
| File uploads  | Multer + Cloudinary                          |
| Email         | Nodemailer                                   |
| Logging       | Pino + pino-http + pino-pretty               |
| Validation    | Zod                                          |
| Documentation | Swagger (swagger-jsdoc + swagger-ui-express) |

---

## Security Architecture

Security is layered and applied globally:

- **Helmet** — sets secure HTTP headers out of the box
- **HPP** — prevents HTTP Parameter Pollution attacks
- **express-rate-limit** — rate limiting on all routes to prevent abuse
- **JWT** — stateless authentication with signed tokens
- **bcrypt** — password hashing with configurable salt rounds
- **Zod** — schema validation on all incoming request bodies

---

## Key Features

- Full REST API with structured routing and MVC pattern
- Image upload and storage via Cloudinary (profile pictures, media)
- Transactional email system via Nodemailer
- Structured JSON logging with Pino for production observability
- Schema validation with Zod on all endpoints
- API fully documented with Swagger UI — available at `/api-docs`
- UUID-based resource identifiers

---

## Project Structure

```
src/
├── server.ts         # Entry point
├── routes/           # Route definitions
├── controllers/      # Request handlers
├── middlewares/      # Auth, validation, error handling
├── models/           # Sequelize models
├── services/         # Business logic
└── config/           # DB, Cloudinary, mailer config
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL database
- Cloudinary account
- SMTP credentials for Nodemailer

### Installation

```bash
git clone https://github.com/capimaker/nexusbk.git
cd nexusbk
pnpm install
```

### Run in development

```bash
pnpm dev
```

### Build for production

```bash
pnpm build
pnpm start
```

### API Documentation

Once running, visit:

```
http://localhost:3000/api-docs
```

---

## Author

Carlos Ramos
[github.com/capimaker](https://github.com/capimaker)
[carlosramos.app](https://carlosramos.app)
