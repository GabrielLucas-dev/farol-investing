import { Module } from '@nestjs/common';
import { BrapiModule } from '../brapi/brapi.module.js';
import { QuotesSyncJob } from './quotes-sync.job.js';
import { QuotesModule } from '../quotes/quotes.module.js';

@Module({
  imports: [BrapiModule, QuotesModule],
  providers: [QuotesSyncJob],
})
export class JobsModule {}
