import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

export interface QuoteInput {
  assetId: string;
  tradingDate: Date;
  close: number;
  marketTime: Date;
}

@Injectable()
export class QuotesRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findAssetsByTickers(tickers: string[]) {
    const rows = await this.prisma.asset.findMany({
      where: { ticker: { in: tickers } },
      select: { id: true, ticker: true },
    });
    return rows;
  }

  async findAllQuotes() {
    const rows = await this.prisma.quote.findMany({
      select: {
        asset: { select: { ticker: true, name: true } },
        tradingDate: true,
        close: true,
        marketTime: true,
      },
    });
    return rows;
  }

  async findAllTickers() {
    const rows = await this.prisma.asset.findMany({
      select: { ticker: true },
      orderBy: { ticker: 'asc' },
    });
    return rows.map((a) => a.ticker);
  }

  async upsertMany(quotes: QuoteInput[]) {
    await this.prisma.$transaction(
      quotes.map(({ assetId, tradingDate, close, marketTime }) =>
        this.prisma.quote.upsert({
          where: { assetId_tradingDate: { assetId, tradingDate } },
          create: { assetId, tradingDate, close, marketTime },
          update: { close, marketTime },
        }),
      ),
    );
  }

  /** Última cotação gravada de cada ativo (ativos sem nenhuma cotação ficam de fora). */
  async findLatestQuotes() {
    const rows = await this.prisma.asset.findMany({
      orderBy: { ticker: 'asc' },
      select: {
        ticker: true,
        name: true,
        quotes: {
          orderBy: { tradingDate: 'desc' },
          take: 1,
          select: { tradingDate: true, close: true, marketTime: true },
        },
      },
    });
    return rows.filter((asset) => asset.quotes.length > 0);
  }
}
