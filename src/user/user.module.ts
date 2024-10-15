import { Prisma, User } from '@prisma/client';
import { forwardRef, Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { PrismaModule } from 'prisma/prisma.module';
import { UserService } from './user.service';
import { AuthModule } from '../auth/auth.module';
import { AuthService } from 'src/auth/auth.service';

@Module({
  imports: [
    PrismaModule,
    forwardRef(() => AuthModule), // Evite les circular dependencies entre UserModule et AuthModule c'est à dire que UserModule dépend de AuthModule et AuthModule dépend de UserModule
  ],
  controllers: [UserController],
  providers: [UserService, AuthService],
  exports: [UserService],
})
export class UserModule {}
