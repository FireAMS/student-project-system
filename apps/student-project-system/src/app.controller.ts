import { Controller, Get, Post, Body, Inject } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

@Controller()
export class AppController {

  constructor(
    @Inject('PROJECT_SERVICE') private projectClient: ClientProxy,
    @Inject('AUTH_SERVICE') private authClient: ClientProxy,
  ) {}

  @Post('auth/login')
  login(@Body() data: any) {
    return this.authClient.send('login', data);
  }

  @Post('auth/register')
  register(@Body() data: any) {
  return this.authClient.send('register', data);
}

  @Post('projects')
  createProject(@Body() data: any) {
    return this.projectClient.send('create_project', data);
  }

  @Get('projects')
  getProjects() {
    return this.projectClient.send('get_projects', {});
  }

}