import { Cron } from '@nestjs/schedule';
import { BrapiService } from '../brapi/brapi.service.js';
import { Injectable, Logger } from '@nestjs/common';
import { QuotesService } from '../quotes/quotes.service.js';

@Injectable()
export class QuotesSyncJob {
  private readonly logger = new Logger(QuotesSyncJob.name);

  constructor(
    private readonly brapiService: BrapiService,
    private readonly quotesService: QuotesService
  ) {}

  @Cron('0 19 * * 1-5', {
    name: 'quotes-sync',
    timeZone: 'America/Sao_Paulo',
    waitForCompletion: true,
  })
  async handleDailySync() {
    const tickers = await this.quotesService.findAllTickers();
    if (!tickers.length) {
      this.logger.warn('Nenhum ativo no banco; rode o seed (prisma db seed)');
      return;
    }

    const { results, failed } = await this.brapiService.getQuote(tickers);

    this.logger.log(
      `Cotações: ${results.length} ok, ${failed.length} com falha`,
    );
    if (failed.length) {
      this.logger.warn(`Falharam: ${failed.map((f) => f.symbol).join(', ')}`);
    }

    const { saved, skipped, invalid } =
      await this.quotesService.saveQuotes(results);
    this.logger.log(`Salvas: ${saved}`);
    if (skipped.length) {
      this.logger.warn(`Sem asset no banco: ${skipped.join(', ')}`);
    }
    if (invalid.length) {
      this.logger.warn(`Sem preço ou data válidos: ${invalid.join(', ')}`);
    }
  }
}
