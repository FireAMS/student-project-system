import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('submissions')
export class Submission {

  @PrimaryGeneratedColumn()
  submissionId: number;

  @Column()
  projectId: string;

  @Column()
  version: number;

  @Column()
  fileUrl: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  timeStamp: Date;
}
