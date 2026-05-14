import { Controller, Get, Post, Patch, Delete, Body, Inject, Param, UploadedFile, UseInterceptors } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ClientProxy } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { firstValueFrom } from 'rxjs';

@Controller()
export class AppController {
  getHello(): any {
    throw new Error('Method not implemented.');
  }

  constructor(
    private readonly httpService: HttpService,
    @Inject('PROJECT_SERVICE') private projectClient: ClientProxy,
    @Inject('AUTH_SERVICE') private authClient: ClientProxy,
    @Inject('USER') private userClient: ClientProxy,
  ) {}

  // ─── AUTH ─────────────────────────────────────────────
  @Post('auth/register')
  register(@Body() data: any) {
    return this.authClient.send('register', data);
  }

  @Post('auth/login')
  login(@Body() data: any) {
    return this.authClient.send('login', data);
  }

  // ─── PROJECTS ─────────────────────────────────────────
  @Post('projects')
  createProject(@Body() data: any) {
    return this.projectClient.send('create_project', data);
  }

  @Get('projects')
  getProjects() {
    return this.projectClient.send('get_projects', {});
  }

  @Patch('projects/:id/status')
  updateProjectStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.projectClient.send('update_project_status', { id, status });
  }

  @Delete('projects/:id')
  deleteProject(@Param('id') id: string) {
    return this.projectClient.send('delete_project', id);
  }

  // ─── USERS ────────────────────────────────────────────
  @Post('users')
  createUser(@Body() data: any) {
    return this.userClient.send('create_user', data);
  }

  @Get('users')
  getAllUsers() {
    return this.userClient.send('get_all_users', {});
  }

  @Get('users/:id')
  getUser(@Param('id') id: string) {
    return this.userClient.send('get_user', Number(id));
  }

  @Patch('users/:id')
  updateUser(@Param('id') id: string, @Body() data: any) {
    return this.userClient.send('update_user', { id: Number(id), body: data });
  }

  @Delete('users/:id')
  deleteUser(@Param('id') id: string) {
    return this.userClient.send('delete_user', Number(id));
  }

  // ─── SUBMISSIONS (HTTP) ───────────────────────────────
  @Post('submissions/upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSubmission(
    @UploadedFile() file: Express.Multer.File,
    @Body('projectId') projectId: string,
  ) {
    const formData = new FormData();
    formData.append('file', new Blob([file.buffer as unknown as ArrayBuffer], { type: file.mimetype }), file.originalname);
    formData.append('projectId', projectId);
    const response = await firstValueFrom(
      this.httpService.post<any>('http://submission-service:3004/submissions/upload', formData)
    );
    return response.data;
  }

  @Get('submissions/project/:projectId')
  async getSubmissions(@Param('projectId') projectId: string) {
    const response = await firstValueFrom(
      this.httpService.get<any>(`http://submission-service:3004/submissions/project/${projectId}`)
    );
    return response.data;
  }

  // ─── FEEDBACK ─────────────────────────────────────────
  @Post('submissions/feedback')
  async addFeedback(@Body() body: any) {
    const response = await firstValueFrom(
      this.httpService.post<any>('http://submission-service:3004/submissions/feedback', body)
    );
    return response.data;
  }

  @Get('submissions/feedback/:projectId')
  async getFeedbacks(@Param('projectId') projectId: string) {
    const response = await firstValueFrom(
      this.httpService.get<any>(`http://submission-service:3004/submissions/feedback/${projectId}`)
    );
    return response.data;
  }
}