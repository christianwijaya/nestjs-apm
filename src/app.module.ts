import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './users/user.module';
import { User } from './entities/user.entity';
import { APMInterceptor } from './interceptors/observability.interceptor';
import { ProductController } from './example-new-controller';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5433,
      username: 'postgres',
      password: 'postgres',
      database: 'postgres',
      entities: [User],
      synchronize: false, // Set to false for production
      logging: true,
    }),
    UserModule,
  ],
  controllers: [AppController, ProductController],
  providers: [
    AppService,
    {
      provide: APP_INTERCEPTOR,
      useClass: APMInterceptor,
    },
  ],
})
export class AppModule {}
