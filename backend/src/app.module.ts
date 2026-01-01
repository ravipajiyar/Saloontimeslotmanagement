import { Module, OnModuleInit } from '@nestjs/common';
import { TypeOrmModule, InjectRepository } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { Repository } from 'typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { AppointmentsModule } from './appointments/appointments.module';
import { SalonService } from './appointments/entities/service.entity';
import { BullModule } from '@nestjs/bull';
import { NotificationTemplate } from './appointments/entities/notification-template.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DATABASE_HOST || 'localhost',
      port: parseInt(process.env.DATABASE_PORT || '5432', 10),
      username: process.env.DATABASE_USER || 'user',
      password: process.env.DATABASE_PASSWORD || 'password',
      database: process.env.DATABASE_NAME || 'salon_booking',
      autoLoadEntities: true,
      synchronize: true, 
    }),
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    // Added NotificationTemplate to this list
    TypeOrmModule.forFeature([SalonService, NotificationTemplate]), 
    AuthModule,
    UsersModule,
    AppointmentsModule,
  ],
})
export class AppModule implements OnModuleInit {
  constructor(
    @InjectRepository(SalonService)
    private serviceRepo: Repository<SalonService>,
    @InjectRepository(NotificationTemplate) 
    private templateRepo: Repository<NotificationTemplate>,
  ) {}

  async onModuleInit() {
    // 1. Seed Salon Services
    const count = await this.serviceRepo.count();
    if (count === 0) {
      await this.serviceRepo.save([
        { name: 'Haircut', duration: 30 },
        { name: 'Massage', duration: 60 },
        { name: 'Manicure', duration: 45 },
        { name: 'Spa Treatment', duration: 90 },
      ]);
      console.log('✅ Success: Seeded initial Salon Services.');
    }

    // 2. Seed Notification Templates (Requirement 4)
    const templateCount = await this.templateRepo.count();
    if (templateCount === 0) {
      await this.templateRepo.save([
        { 
          name: 'Standard Confirmation', 
          content: 'Hello, your salon appointment is confirmed for {{time}}.' 
        },
        { 
          name: 'Premium Welcome', 
          content: 'Welcome! We are excited to see you for your luxury treatment at {{time}}.' 
        },
        { 
          name: 'Quick Reminder', 
          content: 'Friendly reminder: Your haircut is scheduled today at {{time}}.' 
        },
      ]);
      console.log('✅ Success: Seeded Notification Templates.');
    }
  }
}