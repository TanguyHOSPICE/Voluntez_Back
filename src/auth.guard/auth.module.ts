import { AuthService } from './auth.service';
// import { User } from '@prisma/client';
import { Module } from '@nestjs/common';
import { UserModule } from 'src/user/user.module';
import { AuthController } from './auth.controller';
import { JwtModule, JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    UserModule,
    //Permet au module de fonctionner de manière globale dans l'application
    JwtModule.register({
      global: true,
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtService],
  exports: [],
})
export class AuthModule {}
