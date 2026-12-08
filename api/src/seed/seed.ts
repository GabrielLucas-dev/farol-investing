import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import { ASSET_NAMES } from './asset-names.js';

// Popula a tabela de ativos. Pode rodar várias vezes: usa upsert pelo ticker.
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error('DATABASE_URL não definida');

const assets = Object.entries(ASSET_NAMES).map(([ticker, name]) => ({
  ticker,
  name,
}));

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

try {
  await prisma.$transaction(
    assets.map(({ ticker, name }) =>
      prisma.asset.upsert({
        where: { ticker },
        create: { ticker, name },
        update: { name },
      }),
    ),
  );
  console.log(`Seed concluído: ${assets.length} ativos`);
} finally {
  await prisma.$disconnect();
}
