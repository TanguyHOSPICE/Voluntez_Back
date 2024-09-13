import { Module } from '@nestjs/common';
import { TaskService } from './task.service';
import { TaskController } from './task.controller';
import { Prisma } from '@prisma/client';
import { PrismaModule } from 'prisma/prisma.module';
// import { AssociationModule } from 'src/association/association.module';

@Module({
  imports: [PrismaModule /*,  AssociationModule */],
  controllers: [TaskController],
  providers: [TaskService],
  exports: [TaskService],
})
export class TaskModule {}
