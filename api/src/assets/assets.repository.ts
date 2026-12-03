import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class AssetsRepository {
    constructor(private prisma: PrismaService) {}

    async getAssets() {
        const rows = await this.prisma.asset.findMany(
            {
                select: {
                    ticker: true,
                    name: true,
                },
                orderBy: {
                    ticker: 'asc'
                } 
            },
        )
        return rows
    }
}