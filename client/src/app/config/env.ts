import { z } from 'zod';

const booleanFromString = z
  .enum(['true', 'false'])
  .default('false')
  .transform((value) => value === 'true');

const envSchema = z.object({
  VITE_APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  VITE_PORT: z.coerce.number().int().positive().default(5173),
  VITE_API_BASE_URL: z.string().default('/api'),
  VITE_ENABLE_MSW: booleanFromString,
  VITE_GENERATE_SOURCEMAP: booleanFromString,
  VITE_AWS_REGION: z.string().default(''),
  VITE_AWS_USER_POOL_ID: z.string().default(''),
  VITE_AWS_USER_POOL_CLIENT_ID: z.string().default(''),
  VITE_AWS_IDENTITY_POOL_ID: z.string().default('')
});

const parsedEnv = envSchema.safeParse(import.meta.env);

if (!parsedEnv.success) {
  const errors = parsedEnv.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment configuration:\n${errors.join('\n')}`);
}

const envValues = parsedEnv.data;

export const env = {
  APP_ENV: envValues.VITE_APP_ENV,
  PORT: envValues.VITE_PORT,
  API_BASE_URL: envValues.VITE_API_BASE_URL,
  ENABLE_MSW: envValues.VITE_ENABLE_MSW,
  GENERATE_SOURCEMAP: envValues.VITE_GENERATE_SOURCEMAP,
  AWS_REGION: envValues.VITE_AWS_REGION,
  AWS_USER_POOL_ID: envValues.VITE_AWS_USER_POOL_ID,
  AWS_USER_POOL_CLIENT_ID: envValues.VITE_AWS_USER_POOL_CLIENT_ID,
  AWS_IDENTITY_POOL_ID: envValues.VITE_AWS_IDENTITY_POOL_ID
} as const;

export type AppEnv = typeof env;
