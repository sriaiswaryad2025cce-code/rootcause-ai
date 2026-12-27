import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';

export function createApp() {
  const app = express();

  // Needed so rate limiting sees the real client IP behind Render/Vercel proxies
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin(origin, cb) {
        // Allow same-origin / curl (no Origin header) and configured frontends
        if (!origin || env.clientOrigins.includes(origin)) return cb(null, true);
        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );
  app.use(compression());
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/health', healthRoutes);
  app.use('/api', apiLimiter);

  app.use('/api/auth', authRoutes);

  // Feature routers are mounted here in later phases:
  //   /api/logs, /api/analysis, /api/incidents, /api/reports, /api/dashboard

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
