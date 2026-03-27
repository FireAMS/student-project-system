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
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'system',
      database: 'submission_db',
      entities: [Submission],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([Submission]),
  ],
  controllers: [SubmissionController],
  providers: [SubmissionService,S3Service,],

})
export class SubmissionModule {}