import { Controller, Post, Body } from '@nestjs/common';
import { AuthServiceService } from './auth-service.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('auth')
export class AuthServiceController {
  getHello(): any {
    throw new Error('Method not implemented.');
  }

  constructor(private readonly authService: AuthServiceService) {}

  @Post('register')
  register(@Body() body: any) {
    return this.authService.register(
      body.email,
      body.pwd,
      body.role,
    );
  }  

  @MessagePattern('login')
  login(@Payload() data: any) {
    return this.authService.login(data.email, data.pwd);
  }

 /*  @Post('login')
  login(@Body() body: any) {
    return this.authService.login(
      body.email,
      body.pwd,
    ); 
  }*/

  

}