import { BadRequestException, Injectable } from '@nestjs/common';
import { AssetsRepository } from './assets.repository.js';

@Injectable()
export class AssetsService {
    constructor(private readonly assetsRepository: AssetsRepository) {}

    async getAssets() {
        const rows = await this.assetsRepository.getAssets()
        if (rows.length === 0) {
            throw new BadRequestException("Nenhuma ação foi encontrada")
        }

        return rows
    }
}
