import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserProfile } from './users/entities/users-profile.entity';

@Injectable()
export class UserServiceService {

  constructor(
    @InjectRepository(UserProfile)
    private userRepo: Repository<UserProfile>,
  ) {}

  createUser(data: any) {
    const user = this.userRepo.create(data);
    return this.userRepo.save(user);
  }

  getUser(id: number) {
    return this.userRepo.findOneBy({ userId: id });
  }

  updateUser(id: number, data: any) {
    return this.userRepo.update(id, data);
  }

  deleteUser(id: number) {
    return this.userRepo.delete(id);
  }

  getAllUsers() {
    return this.userRepo.find();
  }
}