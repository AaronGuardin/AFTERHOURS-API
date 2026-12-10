import { registerAs } from '@nestjs/config';
import {
  envSchema,
  MS_PER_DAY,
  REFRESH_TOKEN_REUSE_GRACE_WINDOW_MS,
} from './env.schema.js';

// condition checking for env variable
const result = envSchema.safeParse(process.env);

if (!result.success) {
  const formattedErrors = result.error.issues.map((issue) => {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'env';
    return `${key}: ${issue.message}`;
  });

  throw new Error(
    `Environment validation failed:\n  - ${formattedErrors.join('\n  - ')}`,
  );
}

const parsedEnv = result.data;

export const envConfig = registerAs('env', () => {
  return {
    jwt: {
      accessSecret: parsedEnv.JWT_ACCESS_SECRET,
      accessTtl: parsedEnv.JWT_ACCESS_TTL,
    },
    session: {
      idleTtlDays: parsedEnv.SESSION_IDLE_TTL_DAYS,
      idleTtlMs: parsedEnv.SESSION_IDLE_TTL_DAYS * MS_PER_DAY,
      absoluteTtlDays: parsedEnv.SESSION_ABSOLUTE_TTL_DAYS,
      absoluteTtlMs: parsedEnv.SESSION_ABSOLUTE_TTL_DAYS * MS_PER_DAY,
    },
    refreshToken: {
      ttlDays: parsedEnv.REFRESH_TOKEN_TTL_DAYS,
      ttlMs: parsedEnv.REFRESH_TOKEN_TTL_DAYS * MS_PER_DAY,
      pepper: parsedEnv.REFRESH_TOKEN_PEPPER,
      rotateOnUse: true,
      reuseGraceWindowMs: REFRESH_TOKEN_REUSE_GRACE_WINDOW_MS,
    },
    database: {
      url: parsedEnv.DATABASE_URL,
    },
    ...(parsedEnv.OBSERVE_APP_KEY && parsedEnv.OBSERVE_APP_SECRET
      ? {
          observe: {
            appKey: parsedEnv.OBSERVE_APP_KEY,
            appSecret: parsedEnv.OBSERVE_APP_SECRET,
          },
        }
      : {}),
  };
});
