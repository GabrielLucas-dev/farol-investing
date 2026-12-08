import { HttpError } from '../util/httpError.js';
import type { BrapiClient } from './brapi.client.js';
import { BrapiService } from './brapi.service.js';
import type { BrapiQuote, BrapiQuoteResponse } from './brapi.types.js';

const quote = (symbol: string): BrapiQuote => ({
  requestedSymbol: symbol,
  symbol,
  changed: false,
  data: {
    regularMarketPrice: 10.5,
    regularMarketTime: '2026-12-07T17:00:00-03:00',
  } as BrapiQuote['data'],
});

const httpError = (status: number, retryAfterMs?: number) =>
  new HttpError(status, 'https://brapi.test/quote', retryAfterMs);

// In-memory stand-in for the provider: no network, scripted failures and latency.
class FakeBrapiClient {
  readonly requests: { symbol: string; at: number }[] = [];
  private readonly failures = new Map<string, Error[]>();
  private readonly latencies = new Map<string, number>();
  private readonly withoutResults = new Set<string>();

  // Successful response whose body lacks "results".
  omitResultsFor(symbol: string) {
    this.withoutResults.add(symbol);
  }

  // Each error is thrown once, in order; later requests succeed.
  failWith(symbol: string, ...errors: Error[]) {
    this.failures.set(symbol, errors);
  }

  takes(symbol: string, ms: number) {
    this.latencies.set(symbol, ms);
  }

  async getQuote(symbol: string): Promise<BrapiQuoteResponse> {
    this.requests.push({ symbol, at: Date.now() });
    const latency = this.latencies.get(symbol);
    if (latency) await new Promise((resolve) => setTimeout(resolve, latency));

    const error = this.failures.get(symbol)?.shift();
    if (error) throw error;
    if (this.withoutResults.has(symbol)) return {} as BrapiQuoteResponse;
    return {
      results: [quote(symbol)],
      requestedAt: '2026-12-07T22:00:00Z',
      took: 1,
    };
  }
}

describe('BrapiService.getQuote', () => {
  let client: FakeBrapiClient;
  let service: BrapiService;

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(0);
    client = new FakeBrapiClient();
    service = new BrapiService(client as unknown as BrapiClient);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const getQuote = async (symbols: string[], concurrency?: number) => {
    const [outcome] = await Promise.all([
      service.getQuote(symbols, concurrency),
      vi.runAllTimersAsync(),
    ]);
    return outcome;
  };

  it('returns the quote of every symbol, using one request per symbol', async () => {
    const outcome = await getQuote(['PETR4', 'VALE3']);

    expect(outcome).toEqual({
      results: [quote('PETR4'), quote('VALE3')],
      failed: [],
    });
    expect(client.requests.map((r) => r.symbol)).toEqual(['PETR4', 'VALE3']);
  });

  it('returns an empty result without calling the provider when there are no symbols', async () => {
    const outcome = await getQuote([]);

    expect(outcome).toEqual({ results: [], failed: [] });
    expect(client.requests).toEqual([]);
  });

  it('keeps the other quotes and names the symbol that failed in a later batch', async () => {
    client.failWith('BBAS3', httpError(500));

    const outcome = await getQuote(['PETR4', 'VALE3', 'ITUB4', 'BBAS3'], 2);

    expect(outcome.results).toEqual([
      quote('PETR4'),
      quote('VALE3'),
      quote('ITUB4'),
    ]);
    expect(outcome.failed).toEqual([
      { symbol: 'BBAS3', reason: expect.stringContaining('500') },
    ]);
  });

  it('reports a symbol whose response has no results and keeps the other quotes', async () => {
    client.omitResultsFor('VALE3');

    const outcome = await getQuote(['PETR4', 'VALE3', 'ITUB4']);

    expect(outcome.results).toEqual([quote('PETR4'), quote('ITUB4')]);
    expect(outcome.failed).toEqual([
      { symbol: 'VALE3', reason: expect.stringContaining('results') },
    ]);
  });

  describe('pacing', () => {
    it('sends one request at a time by default, pausing 300 ms between them', async () => {
      client.takes('PETR4', 1_000);

      await getQuote(['PETR4', 'VALE3', 'ITUB4']);

      expect(client.requests).toEqual([
        { symbol: 'PETR4', at: 0 },
        { symbol: 'VALE3', at: 1_300 },
        { symbol: 'ITUB4', at: 1_600 },
      ]);
    });

    it('starts the next batch only after the whole current batch has finished', async () => {
      client.takes('PETR4', 1_000);

      await getQuote(['PETR4', 'VALE3', 'ITUB4'], 2);

      expect(client.requests).toEqual([
        { symbol: 'PETR4', at: 0 },
        { symbol: 'VALE3', at: 0 },
        { symbol: 'ITUB4', at: 1_300 },
      ]);
    });
  });

  describe('rate limit (HTTP 429)', () => {
    it('retries after the delay asked by Retry-After and returns the quote', async () => {
      client.failWith('PETR4', httpError(429, 5_000));

      const outcome = await getQuote(['PETR4']);

      expect(outcome).toEqual({ results: [quote('PETR4')], failed: [] });
      expect(client.requests.map((r) => r.at)).toEqual([0, 5_000]);
    });

    it('waits 1 s and then 2 s when the response has no Retry-After', async () => {
      client.failWith('PETR4', httpError(429), httpError(429));

      const outcome = await getQuote(['PETR4']);

      expect(outcome).toEqual({ results: [quote('PETR4')], failed: [] });
      expect(client.requests.map((r) => r.at)).toEqual([0, 1_000, 3_000]);
    });

    it('gives up after two retries, reports the symbol and moves on', async () => {
      // A third retry would succeed, so it cannot go unnoticed.
      client.failWith('PETR4', httpError(429), httpError(429), httpError(429));

      const outcome = await getQuote(['PETR4', 'VALE3']);

      expect(outcome.results).toEqual([quote('VALE3')]);
      expect(outcome.failed).toEqual([
        { symbol: 'PETR4', reason: expect.stringContaining('429') },
      ]);
      expect(client.requests.map((r) => r.symbol)).toEqual([
        'PETR4',
        'PETR4',
        'PETR4',
        'VALE3',
      ]);
    });
  });

  it.each([
    ['an HTTP error other than 429', httpError(500)],
    ['a network error', new TypeError('fetch failed')],
  ])('does not retry %s', async (_case, error) => {
    client.failWith('PETR4', error);

    const outcome = await getQuote(['PETR4']);

    expect(outcome).toEqual({
      results: [],
      failed: [{ symbol: 'PETR4', reason: String(error) }],
    });
    expect(client.requests).toHaveLength(1);
  });
});
