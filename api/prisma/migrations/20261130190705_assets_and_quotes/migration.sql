-- CreateTable
CREATE TABLE "assets" (
    "id" UUID NOT NULL,
    "ticker" VARCHAR(6) NOT NULL,
    "name" VARCHAR(50) NOT NULL,

    CONSTRAINT "assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quotes" (
    "id" UUID NOT NULL,
    "asset_id" UUID NOT NULL,
    "trading_date" DATE NOT NULL,
    "close" DECIMAL(12,2) NOT NULL,
    "market_time" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quotes_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_asset_id_fkey" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
