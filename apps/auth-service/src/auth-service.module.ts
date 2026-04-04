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
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'system',
  database: process.env.DB_NAME || 'auth_db',
  entities: [User],
  synchronize: true,
}),

  TypeOrmModule.forFeature([User]),

  JwtModule.register({
  secret: process.env.JWT_SECRET || 'fir&t@123',
  signOptions: { expiresIn: '1h' },
})
  ],

  controllers: [AuthServiceController],
  providers: [AuthServiceService],
})


export class AuthServiceModule {}


