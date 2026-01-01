import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('notification_logs')
export class NotificationLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  recipient: string;

  @Column()
  status: string; // 'success' or 'failed'

  @Column({ nullable: true })
  error: string;

  @CreateDateColumn()
  createdAt: Date;
}