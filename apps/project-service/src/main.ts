import { NestFactory } from '@nestjs/core';
import { ProjectServiceModule } from './project-service.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice(ProjectServiceModule, {
    transport: Transport.TCP,
    options: { port: 3003 },
  });

  await app.listen();
}
bootstrap();