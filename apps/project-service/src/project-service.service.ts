import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Project } from './project/schemas/project.schema';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProjectServiceService {
  constructor(
    @InjectModel(Project.name)
    private projectModel: Model<Project>,
    @Inject('USER_SERVICE')
    private userClient: ClientProxy,
  ) {}

 /* async createProject(data: any) {
    // ← Inter-service: verify student exists
    try {
      const student = await firstValueFrom(
        this.userClient.send('get_user', Number(data.studentId))
      );
      if (!student) {
        return { error: `Student with ID ${data.studentId} not found in user service` };
      }
    } catch {
      return { error: `Could not verify student ID ${data.studentId}` };
    }
*/
    async createProject(data: any) {
  // Verify student exists
  try {
    const student = await firstValueFrom(
      this.userClient.send('get_user', Number(data.studentId))
    );
    if (!student || !student.userId) {
      return { error: `Student with ID ${data.studentId} not found` };
    }
  } catch (e) {
    console.error('Student verification error:', e.message);
    return { error: `Could not verify student ID ${data.studentId}` };
  }

  // Verify supervisor exists
  try {
    const supervisor = await firstValueFrom(
      this.userClient.send('get_user', Number(data.supervisorId))
    );
    if (!supervisor || !supervisor.userId) {
      return { error: `Supervisor with ID ${data.supervisorId} not found` };
    }
  } catch (e) {
    console.error('Supervisor verification error:', e.message);
    return { error: `Could not verify supervisor ID ${data.supervisorId}` };
  }

  const project = new this.projectModel(data);
  return project.save();
}




    /* ← Inter-service: verify supervisor exists
    try {
      const supervisor = await firstValueFrom(
        this.userClient.send('get_user', Number(data.supervisorId))
      );
      if (!supervisor) {
        return { error: `Supervisor with ID ${data.supervisorId} not found in user service` };
      }
    } catch {
      return { error: `Could not verify supervisor ID ${data.supervisorId}` };
    }

    const project = new this.projectModel(data);
    return project.save();
  }*/

  async getAllProjects() {
    return this.projectModel.find({ isDeleted: false }).lean();
  }

  async updateProStatus(id: string, status: string) {
    return this.projectModel.findByIdAndUpdate(
      id, { status }, { new: true }
    );
  }

  async getProStatus(id: string) {
    const project = await this.projectModel.findById(id);
    if (!project) return { message: 'Project not found' };
    return project.status;
  }

  async deleteProject(id: string) {
    return this.projectModel.findByIdAndDelete(id);
  }

  async validate(payload: any) {
    return payload;
  }
}