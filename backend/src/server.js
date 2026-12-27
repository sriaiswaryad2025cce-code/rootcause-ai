import http from 'node:http';
import { Server as SocketServer } from 'socket.io';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { createApp } from './app.js';
import logger from './utils/logger.js';

async function start() {
  await connectDB();

  const app = createApp();
  const server = http.createServer(app);

  // Socket.IO is attached now; auth and event wiring arrive in later phases.
  const io = new SocketServer(server, {
    cors: { origin: env.clientOrigins, credentials: true },
  });
  app.set('io', io);

  server.listen(env.PORT, () => {
    logger.info(`API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received, shutting down`);
    io.close();
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', {
    error: reason instanceof Error ? reason : new Error(String(reason)),
  });
});

start().catch((err) => {
  logger.error('Failed to start server', { message: err.message });
  process.exit(1);
});
