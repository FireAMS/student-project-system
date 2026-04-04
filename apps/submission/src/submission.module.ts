import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubmissionService } from './submission.service';
import { SubmissionController } from './submission.controller';
import { Submission } from './submissions/entities/submission.entity';
import { S3Service } from './s3.service';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 5432,
      username: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASS || 'system',
      database: process.env.DB_NAME || 'submission_db',
      entities: [Submission],
      synchronize: true,
    }),

    TypeOrmModule.forFeature([Submission]),
  ],
  controllers: [SubmissionController],
  providers: [SubmissionService,S3Service,],

})
export class SubmissionModule {}