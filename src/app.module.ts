import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TaskModule } from './task/task.module';
// import { EventModule } from './event/event.module';
import { UserModule } from '../user/user.module';
// import { AuthGuard } from './auth.guard/guards/auth.guard';
// import { AuthModule } from './auth.guard/auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    TaskModule,
    // EventModule,
    UserModule,
    // AuthModule,
    ConfigModule.forRoot({ isGlobal: true }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
