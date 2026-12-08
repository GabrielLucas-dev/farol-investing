import { Injectable, NotFoundException } from '@nestjs/common';
import { QuoteInput, QuotesRepository } from './quotes.repository.js';
import { BrapiQuote } from '../brapi/brapi.types.js';

const saoPauloDate = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
});

@Injectable()
export class QuotesService {
  constructor(private readonly quotesRepository: QuotesRepository) {}

  async findAssetsByTickers(tickers: string[]) {
    const rows = await this.quotesRepository.findAssetsByTickers(tickers);
    if (rows.length === 0) {
      throw new NotFoundException(
        `Nenhuma ação encontrada para os tickers [${tickers.join(', ')}]`,
      );
    }
    return rows;
  }

  async findAllQuotes() {
    try{
        const rows = await this.quotesRepository.findAllQuotes();
        if(rows.length === 0) {
            throw new Error("Erro ao buscar ações...")
        }
        return rows
    } catch(error: any) {
        throw new Error(`Erro do servidor [quotesRepository.findAllQuotes()]:\n ${error}`)
    }
  }

  async findAllTickers() {
    return this.quotesRepository.findAllTickers();
  }

  async saveQuotes(quotes: BrapiQuote[]) {
    const assets = await this.quotesRepository.findAssetsByTickers(
      quotes.map((q) => q.symbol),
    );
    const idByTicker = new Map(assets.map((a) => [a.ticker, a.id]));

    const rows: QuoteInput[] = [];
    const skipped: string[] = [];
    const invalid: string[] = [];

    for (const { symbol, data } of quotes) {
      const assetId = idByTicker.get(symbol);
      if (!assetId) {
        skipped.push(symbol);
        continue;
      }
      
      const marketTime = new Date(data?.regularMarketTime ?? '');
      if (
        Number.isNaN(marketTime.getTime()) ||
        !Number.isFinite(data.regularMarketPrice)
      ) {
        invalid.push(symbol);
        continue;
      }
      rows.push({
        assetId,
        marketTime,
        tradingDate: new Date(saoPauloDate.format(marketTime)),
        close: data.regularMarketPrice,
      });
    }

    await this.quotesRepository.upsertMany(rows);
    return { saved: rows.length, skipped, invalid };
  }
}
