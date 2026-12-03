import { Cron } from '@nestjs/schedule';
import { BrapiService } from '../brapi/brapi.service.js';
import { IBOV_TICKERS } from '../util/ibov-tickers.js';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class QuotesSyncJob {
  private readonly logger = new Logger(QuotesSyncJob.name);

  constructor(private readonly brapiService: BrapiService) {}

  @Cron('0 19 * * 1-5', {
    name: 'quotes-sync',
    timeZone: 'America/Sao_Paulo',
    waitForCompletion: true,
  })
  async handleDailySync() {
    const { results, failed } = await this.brapiService.getQuote(IBOV_TICKERS);

    this.logger.log(`Cotações: ${results.length} ok, ${failed.length} com falha`);
    if (failed.length) {
      this.logger.warn(`Falharam: ${failed.map((f) => f.symbol).join(', ')}`);
    }
  }
}
