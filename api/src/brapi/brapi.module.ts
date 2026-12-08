import { Module } from '@nestjs/common';
import { BrapiService } from './brapi.service.js';
import { BrapiClient } from "./brapi.client.js";
import { ApiFetch } from '../util/apiFetch.js';

@Module({
  imports: [],
  providers: [BrapiService, BrapiClient, ApiFetch],
  exports: [BrapiService]
})
export class BrapiModule {}
