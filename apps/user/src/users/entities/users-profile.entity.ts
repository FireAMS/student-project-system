import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('user_profiles')
export class UserProfile {

  @PrimaryGeneratedColumn()
  userId: number;

  @Column()
  name: string;

  @Column({ unique: true })
  rollNum: string;

  @Column()
  role: string;

  @Column()
  department: string;

}
