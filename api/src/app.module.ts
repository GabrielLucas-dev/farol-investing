import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { BrapiModule } from './brapi/brapi.module.js';
import { ConfigModule } from '@nestjs/config';
import { HealthModule } from './health/health.module.js';
import { JobsModule } from './jobs/jobs.module.js';
import { ScheduleModule } from '@nestjs/schedule';
import { PrismaModule } from './prisma/prisma.module.js';
import { z } from 'zod';
import { AssetsModule } from './assets/assets.module.js';
import { QuotesModule } from './quotes/quotes.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: z.object({
        BRAPI_TOKEN: z.string().min(1),
        DATABASE_URL: z.string().min(1),
      }),
    }),
    ScheduleModule.forRoot(),
    JobsModule,
    BrapiModule,
    HealthModule,
    PrismaModule,
    AssetsModule,
    QuotesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
