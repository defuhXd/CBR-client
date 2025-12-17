import { Redis } from 'ioredis';
import { env } from '../../config/env.js';
import { logger } from './logger.js';

type Entry<T> = { expiresAt: number; value: T };

const memoryStore = new Map<string, Entry<unknown>>();

const redisUrl = env.REDIS_URL?.trim();
export const redisClient =
  redisUrl && redisUrl.length
    ? new Redis(redisUrl, {
        lazyConnect: true,
        maxRetriesPerRequest: 1
      })
    : null;

if (redisClient) {
  redisClient.on('error', (err: unknown) => logger.warn({ err }, 'Redis error'));
  redisClient
    .connect()
    .then(() => logger.info('Redis connected'))
    .catch((err: unknown) => logger.warn({ err }, 'Redis connect failed, fallback to memory cache'));
}

export async function cacheGetOrSet<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
  // Try Redis first
  if (redisClient) {
    try {
      const cached = await redisClient.get(key);
      if (cached !== null) return JSON.parse(cached) as T;

      const value = await fn();
      await redisClient.set(key, JSON.stringify(value), 'PX', ttlMs);
      return value;
    } catch (err) {
      logger.warn({ err }, 'Redis cache failed, fallback to memory');
    }
  }

  // Fallback to in-memory
  const now = Date.now();
  const hit = memoryStore.get(key);
  if (hit && hit.expiresAt > now) return hit.value as T;

  const value = await fn();
  memoryStore.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export function getRedisStatus(): 'connected' | 'unavailable' | 'disabled' {
  if (!redisClient) return 'disabled';
  return (redisClient as any).status === 'ready' ? 'connected' : 'unavailable';
}

export async function closeRedis(): Promise<void> {
  if (!redisClient) return;
  try {
    await redisClient.quit();
    logger.info('Redis disconnected');
  } catch (err) {
    logger.warn({ err }, 'Redis disconnect error');
  }
}
