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

  @MessagePattern('update_project_status')
  updateProStatus(@Payload() data: { id: string; status: string }) {
    return this.projectService.updateProStatus(data.id, data.status);
  }

  @MessagePattern('get_project_status')
  getProStatus(@Payload() id: string) {
    return this.projectService.getProStatus(id);
  }

  @MessagePattern('delete_project')
  deleteProject(@Payload() id: string) {
    return this.projectService.deleteProject(id);
  }


}




