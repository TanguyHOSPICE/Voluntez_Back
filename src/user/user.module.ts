import { Prisma, User } from '@prisma/client';
import { forwardRef, Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { PrismaModule } from 'prisma/prisma.module';
import { UserService } from './user.service';
// import { AuthModule } from 'src/auth.guard/auth.module';

@Module({
  imports: [
    PrismaModule,
    // forwardRef(() => AuthModule)// Evite les circular dependencies entre UserModule et AuthModule c'est à dire que UserModule dépend de AuthModule et AuthModule dépend de UserModule
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
