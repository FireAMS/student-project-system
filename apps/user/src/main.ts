import { NestFactory } from '@nestjs/core';
import { UserServiceModule } from './user.module';

async function bootstrap() {
  const app = await NestFactory.create(UserServiceModule);
  const port = Number(process.env.PORT) || 3002;
console.log('Running on port:', port);
await app.listen(port);
}
bootstrap();
