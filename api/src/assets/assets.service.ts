import { Injectable, NotFoundException } from '@nestjs/common';
import { AssetsRepository } from './assets.repository.js';

@Injectable()
export class AssetsService {
    constructor(private readonly assetsRepository: AssetsRepository) {}

    async getAssets() {
        return this.assetsRepository.getAssets()
    }

    async getAssetById(id: string) {
        const row = await this.assetsRepository.getAssetById(id)
        if(!row) {
            throw new NotFoundException(`Ação com id = ${id} não foi encontrada`)
        }
        return row
    }
}
