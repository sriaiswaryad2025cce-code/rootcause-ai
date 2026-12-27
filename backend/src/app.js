
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import analysisRoutes from './routes/analysis.routes.js';
import { env } from './config/env.js';

import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';

import healthRoutes from './routes/health.routes.js';
import authRoutes from './routes/auth.routes.js';
import logRoutes from './routes/log.routes.js';

export function createApp() {
  const app = express();

  // Trust proxy for deployment platforms
  app.set('trust proxy', 1);

  // Disable Express fingerprinting
  app.disable('x-powered-by');

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.use(
    cors({
      origin(origin, cb) {
        if (!origin || env.clientOrigins.includes(origin)) {
          return cb(null, true);
        }

        return cb(new Error('Not allowed by CORS'));
      },
      credentials: true,
    })
  );

  // Response compression
  app.use(compression());

  // Parse JSON request bodies
  app.use(express.json({ limit: '1mb' }));

  // Health check route
  app.use('/api/health', healthRoutes);

  // API rate limiting
  app.use('/api', apiLimiter);

  // Authentication routes
  app.use('/api/auth', authRoutes);

  // Log upload and listing routes
app.use('/api/logs', logRoutes);

// AI analysis routes
app.use('/api/analysis', analysisRoutes);

// Handle unknown routes
app.use(notFound);

// Centralized error handling
app.use(errorHandler);
  return app;
}
