/*import { Injectable } from '@nestjs/common';

@Injectable()
export class ProjectServiceService {
  getHello(): string {
    return 'Hello World!';
  }
}
  */

import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from './project/schemas/project.schema';

@Injectable()
export class ProjectServiceService {

  constructor(
    @InjectModel(Project.name)
    private projectModel: Model<Project>,
  ) {}

  async createProject(data: any) {
    const project = new this.projectModel(data);
    return project.save();
  }

  async getAllProjects() {
    return this.projectModel.find().lean();
  }

  async updateProStatus(id: string, status: string) {
    return this.projectModel.findByIdAndUpdate(
      id,
      { status },
      { new: true },
    );
  }

 async getProStatus(id: string) {
  const project = await this.projectModel.findById(id);

  if (!project) {
    return { message: "Project not found" };
  }

  return project.status;
}

  async deleteProject(id: string) {
    return this.projectModel.findByIdAndDelete(id);
  }

  async validate(payload: any) {
  return payload;
}
}