import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { AssetsService } from './assets.service.js';

@Controller('assets')
export class AssetsController {
    constructor(private readonly assetsService: AssetsService) {}

    @Get()
    async getAssets() {
        const assets = await this.assetsService.getAssets()
        return assets
    }   

    @Get('/:id')
    async getAssetById(@Param('id', ParseUUIDPipe) id: string) {
        const asset = await this.assetsService.getAssetById(id)
        return asset
    }
}
