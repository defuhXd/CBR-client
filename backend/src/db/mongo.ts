import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { logger } from '../shared/utils/logger.js';

export async function connectMongo() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.MONGO_URI);
  logger.info('Mongo connected');
}

export async function disconnectMongo() {
  await mongoose.disconnect();
  logger.info('Mongo disconnected');
}

export function mongoReady(): boolean {
  return mongoose.connection.readyState === 1;
}
