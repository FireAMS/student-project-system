import { Controller, Post, Get, Patch, Delete, Param, Body } from '@nestjs/common';
import { UserServiceService } from './user.service';

@Controller('users')
export class UserServiceController {
 @Get()
getHello() {
  return 'Hello World!';
}

  constructor(private readonly userService: UserServiceService) {}

  @Post()
  createUser(@Body() body: any) {
    return this.userService.createUser(body);
  }

  @Get()
  getAllUsers() {
    return this.userService.getAllUsers();
  }

  @Get(':id')
  getUser(@Param('id') id: number) {
    return this.userService.getUser(id);
  }

  @Patch(':id')
  updateUser(
    @Param('id') id: number,
    @Body() body: any,
  ) {
    return this.userService.updateUser(id, body);
  }

  @Delete(':id')
  deleteUser(@Param('id') id: number) {
    return this.userService.deleteUser(id);
  }
}