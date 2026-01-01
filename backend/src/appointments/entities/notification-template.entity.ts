import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('notification_templates')
export class NotificationTemplate {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // e.g., "Confirmation Email"

  @Column('text')
  content: string; // e.g., "Hello {{name}}, your appointment is at {{time}}."
}