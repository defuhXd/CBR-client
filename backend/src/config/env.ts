import 'dotenv/config';
import { z } from 'zod';

const EnvSchema = z.object({
  NODE_ENV: z.string().optional().default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  TRUST_PROXY: z.union([z.literal('loopback'), z.literal('true'), z.literal('false'), z.coerce.number().int()]).default('loopback'),

  MONGO_URI: z.string().min(1),

  CBR_BASE_URL: z.string().default('https://www.cbr.ru/scripts/XML_daily.asp'),
  CBR_TIMEOUT_MS: z.coerce.number().int().positive().default(7000),

  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  SWAGGER_ENABLED: z.coerce.boolean().default(true),
  SWAGGER_SERVER_URL: z.string().default('http://localhost:3000'),
  REDIS_URL: z.string().optional().default('')
});

export const env = EnvSchema.parse(process.env);
