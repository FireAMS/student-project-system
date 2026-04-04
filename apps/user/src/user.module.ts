import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserServiceController } from './user.controller';
import { UserServiceService } from './user.service';
import { UserProfile } from './users/entities/users-profile.entity';

@Module({
  imports: [
 TypeOrmModule.forRoot({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'system',
  database: process.env.DB_NAME || 'users_db',
  entities: [UserProfile],
  synchronize: true,
}),
    TypeOrmModule.forFeature([UserProfile]),
  ],
  controllers: [UserServiceController],
  providers: [UserServiceService],
})
export class UserServiceModule {}