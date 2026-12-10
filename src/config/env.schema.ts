import { z } from 'zod';

export const MS_PER_DAY = 24 * 60 * 60 * 1000;
export const REFRESH_TOKEN_REUSE_GRACE_WINDOW_MS = 5_000;
export const MAX_SAFE_DAYS = Math.floor(Number.MAX_SAFE_INTEGER / MS_PER_DAY);

const emptyToUndefined = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

const optionalTrimmedString = () =>
  z.preprocess(emptyToUndefined, z.string().trim().min(1).optional());

export const envSchema = z
  .object({
    JWT_ACCESS_SECRET: z
      .string()
      .min(32)
      .refine((v) => !/\s/.test(v), {
        message: 'JWT_ACCESS_SECRET must not contain whitespace',
      }),

    JWT_ACCESS_TTL: z.string().regex(/^[1-9]\d*[smhd]$/, {
      message: 'JWT_ACCESS_TTL must be a positive duration like 15m, 1h, or 7d',
    }),

    SESSION_IDLE_TTL_DAYS: z.coerce.number().int().min(1).max(MAX_SAFE_DAYS),

    SESSION_ABSOLUTE_TTL_DAYS: z.coerce
      .number()
      .int()
      .min(1)
      .max(MAX_SAFE_DAYS),

    REFRESH_TOKEN_TTL_DAYS: z.coerce.number().int().min(1).max(MAX_SAFE_DAYS),

    REFRESH_TOKEN_PEPPER: z
      .string()
      .refine((v) => Buffer.byteLength(v, 'utf8') >= 32, {
        message: 'REFRESH_TOKEN_PEPPER must be at least 32 bytes',
      })
      .refine((v) => !/\s/.test(v), {
        message: 'REFRESH_TOKEN_PEPPER must not contain whitespace',
      }),

    DATABASE_URL: z
      .string()
      .url()
      .refine((v) => /^postgres(?:ql)?:/i.test(v), {
        message: 'DATABASE_URL must use postgres:// or postgresql://',
      })
      .refine(
        (v) => {
          try {
            return Boolean(new URL(v).hostname);
          } catch {
            return false;
          }
        },
        {
          message: 'DATABASE_URL must include a valid hostname',
        },
      ),

    OBSERVE_APP_KEY: optionalTrimmedString(),
    OBSERVE_APP_SECRET: optionalTrimmedString(),
  })
  .superRefine((env, ctx) => {
    if (env.SESSION_ABSOLUTE_TTL_DAYS <= env.SESSION_IDLE_TTL_DAYS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['SESSION_ABSOLUTE_TTL_DAYS'],
        message: 'Must be greater than SESSION_IDLE_TTL_DAYS',
      });
    }

    if (env.REFRESH_TOKEN_TTL_DAYS > env.SESSION_ABSOLUTE_TTL_DAYS) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['REFRESH_TOKEN_TTL_DAYS'],
        message: 'Must not exceed SESSION_ABSOLUTE_TTL_DAYS',
      });
    }

    if (Boolean(env.OBSERVE_APP_KEY) !== Boolean(env.OBSERVE_APP_SECRET)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['OBSERVE_APP_SECRET'],
        message:
          'OBSERVE_APP_KEY and OBSERVE_APP_SECRET must be provided together',
      });
    }
  });

export type ValidatedEnv = z.infer<typeof envSchema>;
