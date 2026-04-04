import { Controller } from '@nestjs/common';
import { AuthServiceService } from './auth-service.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AuthServiceController {

  constructor(private readonly authService: AuthServiceService) {}

  @MessagePattern('register')
  register(@Payload() data: any) {
    return this.authService.register(data.email, data.pwd, data.role);
  }

  @MessagePattern('login')
  login(@Payload() data: any) {
    return this.authService.login(data.email, data.pwd);
  }
  
}