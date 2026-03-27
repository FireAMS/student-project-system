import { Test, TestingModule } from '@nestjs/testing';
import { UserServiceController } from './user.controller';
import { UserServiceService } from './user.service';

describe('UserController', () => {
  let userController: UserServiceController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [UserServiceController],
      providers: [UserServiceService],
    }).compile();

    userController = app.get<UserServiceController>(UserServiceController);
  });

  describe('root', () => {
    it('should return "Hello World!"', () => {
      expect(userController.getHello()).toBe('Hello World!');
    });
  });
});
