/*
  Warnings:

  - A unique constraint covering the columns `[ticker]` on the table `assets` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[asset_id,trading_date]` on the table `quotes` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "assets_ticker_key" ON "assets"("ticker");

-- CreateIndex
CREATE UNIQUE INDEX "quotes_asset_id_trading_date_key" ON "quotes"("asset_id", "trading_date");
