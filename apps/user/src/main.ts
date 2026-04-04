import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user.module';
import { Transport } from '@nestjs/microservices';

async function bootstrap() {
  const app = await NestFactory.createMicroservice(UserServiceModule, {
    transport: Transport.TCP,
    options: { 
      host: '0.0.0.0',
      port: 3002 },
  });
  await app.listen();
}
bootstrap();