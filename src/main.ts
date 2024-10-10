import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './exceptions/custom_exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalFilters(new HttpExceptionFilter()); // Utilisation de la classe HttpExceptionFilter pour gérer les exceptions
  app.useGlobalPipes(new ValidationPipe()); // Utilisation de la classe ValidationPipe pour valider les données entrantes
  app.enableCors();
  await app.listen(3000); // Ecoute sur le port 3000
}
bootstrap();
