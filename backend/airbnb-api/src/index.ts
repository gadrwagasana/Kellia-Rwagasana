import 'dotenv/config';
import compression from 'compression';
import cors from 'cors';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import morgan from 'morgan';
import { connectDB } from './config/prisma.js';
import { setupSwagger } from './config/swagger.js';
import { deprecateV1 } from './middlewares/deprecation.middleware.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { generalLimiter, strictPostLimiter } from './middlewares/rateLimiter.js';
import v1Router from './routes/v1/index.js';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(process.env.NODE_ENV === 'production' ? morgan('combined') : morgan('dev'));
app.use(compression());
app.use(cors({ origin: process.env.CORS_ORIGIN ?? '*' }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(generalLimiter);
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.method === 'POST') {
    strictPostLimiter(req, res, next);
    return;
  }
  next();
});

app.get('/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date()
  });
});

setupSwagger(app);

app.use('/api/v1', deprecateV1, v1Router);

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Route not found' });
});

app.use(errorHandler);

async function startServer() {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  try {
    await connectDB();
  } catch (error) {
    console.error('Database connection failed. Health and Swagger still work, but database routes need PostgreSQL.');
    console.error(error);
  }
}

void startServer();
