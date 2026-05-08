import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  app.enableCors();

  const frontendDist = join(__dirname, '..', 'src', 'frontend', 'dist');
  app.useStaticAssets(frontendDist, { prefix: '/' });

  const port = process.env.PORT ?? 3002;
  await app.listen(port);
  console.log(`Solucap Plan backend running on port ${port}`);
}

bootstrap();
