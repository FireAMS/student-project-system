import { Controller, Post, Body, Patch, Param, Get, Delete, UseGuards } from '@nestjs/common';
import { ProjectServiceService } from './project-service.service';
import { JwtAuthGuard } from './auth/jwt-auth.guard';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('projects')
export class ProjectServiceController {

  constructor(private readonly projectService: ProjectServiceService) {}

 @MessagePattern('create_project')
  createProject(@Payload() data: any) {
    return this.projectService.createProject(data);
  }

  @MessagePattern('get_projects')
  getAllProjects() {
    return this.projectService.getAllProjects();
  }

  @Patch(':id/status')
  updateProStatus(
    @Param('id') id: string,
    @Body('status') status: string,
  ) {
    return this.projectService.updateProStatus(id, status);
  }

  @Get(':id/status')
  getProStatus(@Param('id') id: string) {
    return this.projectService.getProStatus(id);
  }

  @Delete(':id')
  deleteProject(@Param('id') id: string) {
    return this.projectService.deleteProject(id);
  }

  /*@UseGuards(JwtAuthGuard)
  @MessagePattern('create_project')
  createProject(@Payload() data: any) {
    return this.projectService.createProject(data);
  }


   @UseGuards(JwtAuthGuard)
   @MessagePattern('get_projects')
    getAllProjects() {
    return this.projectService.getAllProjects();
  }
*/ 
}




