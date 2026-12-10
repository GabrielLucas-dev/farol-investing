import { ConfigService } from '@nestjs/config';
import { ApiFetch } from '../util/apiFetch.js';
import { HttpError } from '../util/httpError.js';
import { BrapiClient } from './brapi.client.js';

const TOKEN = 'test-token';

// Only the network and the environment are replaced; ApiFetch and ConfigService are real.
describe('BrapiClient', () => {
  const fetchStub = vi.fn<typeof fetch>();

  beforeEach(() => {
    fetchStub.mockReset();
    vi.stubGlobal('fetch', fetchStub);
    vi.stubEnv('BRAPI_TOKEN', TOKEN);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  const createClient = () =>
    new BrapiClient(new ApiFetch(), new ConfigService());

  const respondWith = (body: unknown, init?: ResponseInit) =>
    fetchStub.mockResolvedValue(new Response(JSON.stringify(body), init));

  const sentRequest = () => {
    const [input, init] = fetchStub.mock.calls[0];
    return {
      url: new URL(input instanceof Request ? input.url : input),
      headers: new Headers(init?.headers),
    };
  };

  it('requests the v2 quote of a single symbol and returns the response body', async () => {
    const body = { results: [], requestedAt: '2026-12-07T22:00:00Z', took: 1 };
    respondWith(body);

    const response = await createClient().getQuote('PETR4');

    const { url } = sentRequest();
    expect(url.origin + url.pathname).toBe(
      'https://brapi.dev/api/v2/stocks/quote',
    );
    expect(url.searchParams.get('symbols')).toBe('PETR4');
    expect(fetchStub).toHaveBeenCalledTimes(1);
    expect(response).toEqual(body);
  });

  it('sends a symbol with reserved characters as a single query value', async () => {
    respondWith({ results: [] });

    await createClient().getQuote('PETR4&range=5d');

    const { url } = sentRequest();
    expect(url.searchParams.get('symbols')).toBe('PETR4&range=5d');
    expect(url.searchParams.has('range')).toBe(false);
  });

  it('authenticates with a bearer token and keeps the token out of the URL', async () => {
    respondWith({ results: [] });

    await createClient().getQuote('PETR4');

    const { url, headers } = sentRequest();
    expect(headers.get('authorization')).toBe(`Bearer ${TOKEN}`);
    expect(url.href).not.toContain(TOKEN);
  });

  it('lets the HTTP status and retry delay reach the caller on a 429', async () => {
    respondWith({}, { status: 429, headers: { 'retry-after': '2' } });

    const error = await createClient()
      .getQuote('PETR4')
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({ status: 429, retryAfterMs: 2_000 });
  });

  it('does not expose the token in the error of a rejected request', async () => {
    respondWith({}, { status: 401 });

    const error = await createClient()
      .getQuote('PETR4')
      .catch((e: unknown) => e);

    expect(error).toBeInstanceOf(HttpError);
    expect(String(error)).not.toContain(TOKEN);
    expect(JSON.stringify(error)).not.toContain(TOKEN);
  });

  it('fails on construction when BRAPI_TOKEN is not configured', () => {
    vi.stubEnv('BRAPI_TOKEN', undefined);

    expect(createClient).toThrow('BRAPI_TOKEN');
  });
});
