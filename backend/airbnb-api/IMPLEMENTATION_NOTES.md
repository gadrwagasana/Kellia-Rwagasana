# Airbnb API Implementation Notes

## Phase Goals

1. Basic API: Express, MVC folders, thin routes, controllers for business logic, central error handling.
2. Prisma + PostgreSQL: UUID models, relations, cascade deletes, indexes, Prisma client setup with PostgreSQL pooling.
3. Filtering and stats: paginated list endpoints, dynamic Prisma `where` objects, `Promise.all`, grouped stats, and cache invalidation.
4. Validation and errors: Zod schemas, `safeParse`, central Zod/Prisma error handling, correct HTTP status codes.
5. Auth: register, login, JWT auth, role middleware, password hashing, password reset.
6. Bookings: date validation, overlap detection, total calculation, transactions, cancellation.
7. Email: Nodemailer templates with non-crashing email failure handling.
8. Uploads: Multer memory storage, Cloudinary upload/delete, image type and size limits.
9. Swagger: `/api-docs` UI and `/api-docs.json` OpenAPI export.
10. Performance: compression, rate limiting, cache helper, indexes, and connection pooling.
11. Versioning/deployment: `/api/v1`, health check, dynamic `PORT`, production scripts, migrations.
12. AI: LangChain/Groq endpoints for smart search, description generation, support chat, recommendations, and review summaries.

## How To Run

```bash
cd backend/airbnb-api
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Health check:

```http
GET http://localhost:3000/health
```

Swagger:

```http
GET http://localhost:3000/api-docs
GET http://localhost:3000/api-docs.json
```

## Postman Testing Flow

1. Register a host:
   `POST /api/v1/auth/register`
2. Login:
   `POST /api/v1/auth/login`
3. Copy the token and send it as:
   `Authorization: Bearer <token>`
4. Create a listing:
   `POST /api/v1/listings`
5. Search listings:
   `GET /api/v1/listings/search?location=Kigali&type=APARTMENT&page=1&limit=5`
6. Create a booking:
   `POST /api/v1/bookings`
7. Add reviews:
   `POST /api/v1/listings/:id/reviews`
8. Test stats and cache:
   `GET /api/v1/listings/stats`
9. Test AI routes after setting `GROQ_API_KEY`:
   `POST /api/v1/ai/search`

## Common Mistakes

- Forgetting the `/api/v1` prefix.
- Not running `prisma generate` after changing `schema.prisma`.
- Using an expired or missing JWT on protected routes.
- Sending old integer IDs instead of UUID strings.
- Trying to upload files as JSON instead of `multipart/form-data`.
- Running AI routes without `GROQ_API_KEY`.
- Expecting email to send without Gmail app password configuration.

## Best Practices Used

- Routes stay thin and call controllers.
- Controllers validate input before touching Prisma.
- Passwords are hashed and never returned.
- Prisma errors are mapped centrally.
- Expensive queries are cached and invalidated on writes.
- List endpoints are paginated from the start.
- Independent database reads use `Promise.all`.
- IDs are UUIDs for production safety.
- API routes are versioned under `/api/v1`.
- Secrets live in environment variables.
