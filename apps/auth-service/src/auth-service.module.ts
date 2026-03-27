import { Module } from '@nestjs/common';
import { AuthServiceController } from './auth-service.controller';
import { AuthServiceService } from './auth-service.service';

import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user/user.entity';
import { JwtModule } from '@nestjs/jwt';


@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'system',
      database: 'auth_db',
      entities: [User],
      synchronize: true,
    }),

    TypeOrmModule.forFeature([User]),

    JwtModule.register({
  secret: 'SECRET_KEY',
  signOptions: { expiresIn: '1h' },
}),
  ],

  controllers: [AuthServiceController],
  providers: [AuthServiceService],
})


export class AuthServiceModule {}