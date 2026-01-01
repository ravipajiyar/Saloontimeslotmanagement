import { Process, Processor } from '@nestjs/bull';
import type { Job } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { NotificationLog } from './entities/notification-log.entity';
import { NotificationsGateway } from './notifications.gateway';

@Processor('notifications')
export class AppointmentsProcessor {
  constructor(
    @InjectRepository(NotificationLog)
    private logRepo: Repository<NotificationLog>,
    private readonly gateway: NotificationsGateway,
  ) {}

  @Process('send-bulk-notification')
  async handleNotification(job: Job) {
    const { email, time, templateName } = job.data;

    // 1. Log to terminal that we started
    console.log(`\n------------------------------------------------`);
    console.log(`🚀 [Queue] Processing notification for: ${email}`);
    console.log(`⏰ Scheduled Time: ${time}`);
    console.log(`📄 Using Template: ${templateName}`);

    try {
      // 2. Simulate processing time (2-second delay for evaluation purposes)
      await new Promise((resolve) => setTimeout(resolve, 2000));

      // 3. Save Success Log to Database
      const log = this.logRepo.create({
        recipient: email,
        status: 'success',
      });
      await this.logRepo.save(log);

      // 4. Log to terminal that we finished
      console.log(`✅ [Queue] Successfully sent notification to ${email}`);
      console.log(`------------------------------------------------\n`);

      // 5. Send Real-time update via WebSockets to Frontend
      this.gateway.sendUpdate({
        email,
        status: 'success',
        message: `Notification sent using ${templateName}`,
      });

    } catch (error: any) {
      // 6. Handle Failures
      console.error(`❌ [Queue] Failed to process ${email}: ${error.message}`);
      
      const log = this.logRepo.create({
        recipient: email,
        status: 'failed',
        error: error.message,
      });
      await this.logRepo.save(log);

      // 7. Notify Frontend of failure
      this.gateway.sendUpdate({ 
        email, 
        status: 'failed', 
        error: error.message 
      });
    }
  }
}