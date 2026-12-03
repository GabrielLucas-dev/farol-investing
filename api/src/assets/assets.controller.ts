import { Controller, Get } from '@nestjs/common';
import { AssetsService } from './assets.service.js';

@Controller('assets')
export class AssetsController {
    constructor(private readonly assetsService: AssetsService) {}

    @Get()
    async getAssets() {
        const assets = await this.assetsService.getAssets()
        return assets
    }
}
