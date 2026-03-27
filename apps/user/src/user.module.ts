import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserServiceController } from './user.controller';
import { UserServiceService } from './user.service';
import { UserProfile } from './users/entities/users-profile.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'system',
      database: 'users_db',
      entities: [UserProfile],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([UserProfile]),
  ],
  controllers: [UserServiceController],
  providers: [UserServiceService],
})
export class UserServiceModule {}