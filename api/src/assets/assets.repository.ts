import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AssetsRepository {
  constructor(private prisma: PrismaService) {}

  async getAssets() {
    const rows = await this.prisma.asset.findMany({
      select: {
        id: true,
        ticker: true,
        name: true,
      },
      orderBy: {
        ticker: 'asc',
      },
    });
    return rows;
  }

  async getAssetById(id: string) {
    const row = await this.prisma.asset.findUnique({
      where: {
        id: id,
      },
    });
    return row
  }
}
