import { describe, expect, it } from 'vitest';
import type { HealthResponse } from '@/lib/api/generated/types';

describe('HealthResponse type', () => {
  it('matches the backend health contract', () => {
    const payload: HealthResponse = {
      status: 'ok',
      database: 'connected',
    };

    expect(payload.status).toBe('ok');
    expect(payload.database).toBe('connected');
  });
});
