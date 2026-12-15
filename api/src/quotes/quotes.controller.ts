import { Controller, Get } from '@nestjs/common';
import { QuotesService } from './quotes.service.js';

@Controller('/quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get()
  async findAllQuotes() {
    const rows = await this.quotesService.findAllQuotes()
    return rows
  }

  @Get('/latest')
  async findLatestQuotes() {
    const rows = await this.quotesService.findLatestQuotes()
    return rows
  }
}
