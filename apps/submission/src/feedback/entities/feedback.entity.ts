import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('feedbacks')
export class Feedback {
  @PrimaryGeneratedColumn()
  feedbackId: number;

  @Column()
  submissionId: number;

  @Column()
  projectId: string;

  @Column()
  supervisorId: string;

  @Column('text')
  comment: string;

  @CreateDateColumn()
  createdAt: Date;
}