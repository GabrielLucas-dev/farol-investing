import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // O navegador (web em outra porta) só consegue chamar a API se a origem for liberada.
  app.enableCors({ origin: process.env.WEB_ORIGIN ?? 'http://localhost:4200' });
  await app.listen(process.env.PORT ?? 3030);
}
await bootstrap();
