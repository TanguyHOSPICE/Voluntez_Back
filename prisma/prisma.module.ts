import { Module } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
//?Créez un module PrismaModule qui exporte le service PrismaService. Ce module doit être importé dans le module principal AppModule pour que le service PrismaService soit disponible dans toute l'application.
