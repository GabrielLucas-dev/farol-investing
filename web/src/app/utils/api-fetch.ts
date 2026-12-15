import { HttpError } from './http-error';

// TODO: mover para configuração por ambiente quando houver build de produção.
const API_URL = 'http://localhost:3030';
const TIMEOUT_MS = 10_000;

/**
 * Chama o backend e devolve o JSON da resposta já tipado.
 * Lança `HttpError` se o status não for 2xx e o erro nativo do `fetch` em falha de rede ou timeout.
 *
 * @param path caminho da rota, começando com `/` (ex.: `/quotes`)
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${API_URL}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: { Accept: 'application/json', ...init.headers },
    signal: init.signal ?? AbortSignal.timeout(TIMEOUT_MS),
  });

  if (!res.ok) {
    throw new HttpError(res.status, url);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}
