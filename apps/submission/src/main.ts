import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { SubmissionModule } from './submission.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
 await NestFactory.createMicroservice(SubmissionModule, {
  transport: Transport.TCP,
  options: { port: 3004 },
  }).then(app => app.listen());
}
bootstrap();
