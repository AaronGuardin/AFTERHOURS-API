import { envSchema } from './env.schema.js';

const validEnvironment = {
  JWT_ACCESS_SECRET: 'test-access-secret-with-more-than-32-bytes',
  JWT_ACCESS_TTL: '15m',
  SESSION_IDLE_TTL_DAYS: '14',
  SESSION_ABSOLUTE_TTL_DAYS: '30',
  REFRESH_TOKEN_TTL_DAYS: '14',
  REFRESH_TOKEN_PEPPER: 'p'.repeat(32),
  DATABASE_URL: 'postgresql://test:test@127.0.0.1:5432/test',
};

describe('envSchema refresh-token pepper', () => {
  it('requires the pepper at startup', () => {
    const { REFRESH_TOKEN_PEPPER: _pepper, ...missingPepper } = validEnvironment;
    const result = envSchema.safeParse(missingPepper);

    expect(result.success).toBe(false);
  });

  it('requires at least 32 bytes of pepper material', () => {
    expect(
      envSchema.safeParse({
        ...validEnvironment,
        REFRESH_TOKEN_PEPPER: 'p'.repeat(31),
      }).success,
    ).toBe(false);

    expect(envSchema.safeParse(validEnvironment).success).toBe(true);
  });
});
