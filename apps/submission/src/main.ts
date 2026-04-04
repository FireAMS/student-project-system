import * as dotenv from 'dotenv';
dotenv.config();

import { NestFactory } from '@nestjs/core';
import { SubmissionModule } from './submission.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.create(SubmissionModule);
  await app.listen(3004);
}
bootstrap();
// keep as http since it handles file uploads; and S3 directly.