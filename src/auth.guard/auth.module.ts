import { AuthService } from './auth.service';
// import { User } from '@prisma/client';
import { forwardRef, Module } from '@nestjs/common';
import { UserModule } from '../user/user.module';
import { AuthController } from './auth.controller';
import { JwtModule, JwtService } from '@nestjs/jwt';

@Module({
  imports: [
    UserModule,
    // forwardRef(() => UserModule), // Evite les circular dependencies entre AuthModule et UserModule c'est à dire que AuthModule dépend de UserModule et UserModule dépend de AuthModule
    JwtModule.register({
      global: true,
    }), //Permet au module de fonctionner de manière globale dans l'application
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtService],
  // exports: [AuthService],
})
export class AuthModule {}
