import mongoose from 'mongoose';
import { env } from './env.js';
import logger from '../utils/logger.js';

mongoose.set('strictQuery', true);
// Reject query objects like { email: { $ne: null } } coming from user input.
mongoose.set('sanitizeFilter', true);

export async function connectDB() {
  await mongoose.connect(env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });
  logger.info('MongoDB connected');
}

export function dbState() {
  // 0 disconnected, 1 connected, 2 connecting, 3 disconnecting
  return mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
}
