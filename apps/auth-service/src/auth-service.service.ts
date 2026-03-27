import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user/user.entity';

import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthServiceService {
  getHello(): string {
    throw new Error('Method not implemented.');
  }

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(email: string, pwd: string, role: string) {

    const hash = await bcrypt.hash(pwd, 10);

    const user = this.userRepo.create({
      email,
      pwd: hash,
      role,
    });

    return this.userRepo.save(user);
  }

  async login(email: string, pwd: string) {

    const user = await this.userRepo.findOne({ where: { email } });

    if (!user) {
      return { message: "User not found" };
    }

    const match = await bcrypt.compare(pwd, user.pwd);

    if (!match) {
      return { message: "Invalid password" };
    }

    const token = this.generateToken(user);

    return { token };
  }

  generateToken(user: User) {

    const payload = {
      userId: user.userId,
      email: user.email,
      role: user.role,
    };

    return this.jwtService.sign(payload);
  }

  validateToken(token: string) {
    return this.jwtService.verify(token);
  }

}