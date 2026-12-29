import { describe, expect, it } from 'vitest';
import { POST } from './contato';

describe('POST /api/contato (stub da 1.0)', () => {
  it('responde 200 com { ok: true }', async () => {
    const resposta = await POST(new Request('http://localhost/api/contato', { method: 'POST' }));

    expect(resposta.status).toBe(200);
    expect(await resposta.json()).toEqual({ ok: true });
  });
});
