import { Controller, Post, Get, Param, UploadedFile, UseInterceptors, Body } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { SubmissionService } from './submission.service';
import { MessagePattern } from '@nestjs/microservices';

@Controller('submissions')
export class SubmissionController {
  getHello(): any {
    throw new Error('Method not implemented.');
  }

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

 /* @MessagePattern('get_submission_by_project')
getSubmissionTCP(projectId: string) {
  return this.submissionService.getSubmission(projectId);
}*/

}