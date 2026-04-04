import { Module } from '@nestjs/common';
import { ProjectServiceController } from './project-service.controller';
import { ProjectServiceService } from './project-service.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Project, ProjectSchema } from './project/schemas/project.schema';
import { JwtStrategy } from './auth/jwt.strategy';

@Module({
  imports: [
  MongooseModule.forRoot(
  process.env.MONGO_URI || 'mongodb://root:root@localhost:27017/proj_db?authSource=admin'
),
    MongooseModule.forFeature([
      { name: Project.name, schema: ProjectSchema }
    ])
  ],
  controllers: [ProjectServiceController],
  providers: [ProjectServiceService, JwtStrategy],
})
export class ProjectServiceModule {}