# Airbnb API Backend

Production-style REST API for the Airbnb clone.

## Run locally

```bash
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
npm run dev
```

Health check:

```bash
GET http://localhost:3000/health
```

Swagger:

```bash
http://localhost:3000/api-docs
http://localhost:3000/api-docs.json
```

Versioned API base:

```bash
http://localhost:3000/api/v1
```
