import { Controller, Post, Get, Param, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SubmissionService } from './submission.service';

@Controller('submissions')
export class SubmissionController {
  constructor(private readonly submissionService: SubmissionService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('projectId') projectId: string,
  ) {
    return this.submissionService.uploadFile(file, projectId);
  }

  @Get('project/:projectId')
  getSubmission(@Param('projectId') projectId: string) {
    return this.submissionService.getSubmission(projectId);
  }

  @Post('feedback')
  addFeedback(@Body() body: {
    submissionId: number;
    projectId: string;
    supervisorId: string;
    comment: string;
  }) {
    return this.submissionService.addFeedback(body);
  }

  @Get('feedback/:projectId')
  getFeedbacks(@Param('projectId') projectId: string) {
    return this.submissionService.getFeedbacks(projectId);
  }
}