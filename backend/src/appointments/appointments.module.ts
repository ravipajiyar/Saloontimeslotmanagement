// backend/src/appointments/appointments.module.ts

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppointmentsService } from './appointments.service';
import { AppointmentsController } from './appointments.controller';
import { Appointment } from './entities/appointment.entity';
import { SalonService } from './entities/service.entity';
import { BullModule } from '@nestjs/bull';
import { NotificationTemplate } from './entities/notification-template.entity';
import { NotificationLog } from './entities/notification-log.entity';
import { AppointmentsProcessor } from './appointments.processor';
import { NotificationsGateway } from './notifications.gateway';

@Module({
  imports: [
    // Register the entities so the Repository can be injected
    TypeOrmModule.forFeature([Appointment, SalonService, NotificationTemplate, NotificationLog]),
    BullModule.registerQueue({ name: 'notifications' }),
  ],
  providers: [AppointmentsService, AppointmentsProcessor, NotificationsGateway], // Added Processor and Gateway
  controllers: [AppointmentsController],
  exports: [AppointmentsService],
})
export class AppointmentsModule {}