import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Appointment } from './appointment.entity';

@Entity('services')
export class SalonService {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  duration: number; // Duration in minutes (e.g., 30, 60)

  @OneToMany(() => Appointment, (appointment) => appointment.service)
  appointments: Appointment[];
}