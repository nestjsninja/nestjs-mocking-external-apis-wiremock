import { NestFactory } from '@nestjs/core';

import { AppModule } from './app.module';
import { ExternalApiErrorFilter } from './common/external-api-error.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalFilters(new ExternalApiErrorFilter());

  await app.listen(process.env.PORT ?? 3000);
}

bootstrap();
