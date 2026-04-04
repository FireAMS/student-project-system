import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Submission } from './submissions/entities/submission.entity';
import { S3Service } from './s3.service';

@Injectable()
export class SubmissionService {

  constructor(
    @InjectRepository(Submission)
    private submissionRepo: Repository<Submission>,
    private s3Service: S3Service,
  ) {}

  async uploadFile(file: Express.Multer.File, projectId: string) {
    const count = await this.submissionRepo.count({ where: { projectId } });
    const fileUrl = await this.s3Service.uploadFile(file);
    const submission = this.submissionRepo.create({
      projectId,
      version: count + 1,
      fileUrl,
    });
  return this.submissionRepo.save(submission);
  }


  getSubmission(projectId: string) {
    return this.submissionRepo.find({
      where: { projectId }
    });
  }
}
