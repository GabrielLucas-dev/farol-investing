import { Module } from "@nestjs/common";
import { BrapiModule } from "../brapi/brapi.module.js";
import { QuotesSyncJob } from "./quotes-sync.job.js";

@Module({
    imports: [BrapiModule],
    providers: [QuotesSyncJob]
})
export class JobsModule {}