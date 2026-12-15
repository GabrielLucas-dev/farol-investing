import { afterEach, describe, expect, it, vi } from 'vitest';

import { apiFetch } from './api-fetch';
import { HttpError } from './http-error';

function mockFetch(response: Partial<Response>) {
  const fn = vi.fn().mockResolvedValue({ ok: true, status: 200, ...response });
  vi.stubGlobal('fetch', fn);
  return fn;
}

describe('apiFetch', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('chama a URL da API com o path e devolve o JSON', async () => {
    const fetchMock = mockFetch({ json: async () => [{ ticker: 'PETR4' }] });

    const result = await apiFetch<{ ticker: string }[]>('/quotes');

    expect(result).toEqual([{ ticker: 'PETR4' }]);
    expect(fetchMock.mock.calls[0][0]).toMatch(/\/quotes$/);
    expect(fetchMock.mock.calls[0][1].headers.Accept).toBe('application/json');
  });

  it('lança HttpError com o status quando a resposta não é 2xx', async () => {
    mockFetch({ ok: false, status: 404 });

    const erro: unknown = await apiFetch('/quotes').catch((e: unknown) => e);

    expect(erro).toBeInstanceOf(HttpError);
    expect((erro as HttpError).status).toBe(404);
    expect((erro as HttpError).url).toMatch(/\/quotes$/);
  });

  it('devolve undefined em 204, sem tentar ler o corpo', async () => {
    const json = vi.fn();
    mockFetch({ status: 204, json });

    await expect(apiFetch('/quotes')).resolves.toBeUndefined();
    expect(json).not.toHaveBeenCalled();
  });

  it('propaga o erro de rede do fetch', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(apiFetch('/quotes')).rejects.toThrow('Failed to fetch');
  });
});
