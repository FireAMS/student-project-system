import { Controller, Post, Get, Patch, Delete, Param, Body } from '@nestjs/common';
import { UserServiceService } from './user.service';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller('users')
export class UserServiceController {
  
  constructor(private readonly userService: UserServiceService) {}

  @MessagePattern('get_all_users')
  getAllUsers() { 
    return this.userService.getAllUsers(); 
  }

  @MessagePattern('get_user')
  getUser(@Payload() id: number) { 
    return this.userService.getUser(id); 
  }

  @MessagePattern('create_user')
  createUser(@Payload() data: any) { 
    return this.userService.createUser(data); 
  }

  @MessagePattern('update_user')
  updateUser(@Payload() data: { id: number; body: any }) {
    return this.userService.updateUser(data.id, data.body);
  }

  @MessagePattern('delete_user')
  deleteUser(@Payload() id: number) { 
    return this.userService.deleteUser(id); 
  }
 

}