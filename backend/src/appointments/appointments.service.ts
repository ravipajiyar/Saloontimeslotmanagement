import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, MoreThan, Not } from 'typeorm';
import { Appointment } from './entities/appointment.entity';
import { SalonService } from './entities/service.entity';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { InjectQueue } from '@nestjs/bull';
import type { Queue } from 'bull'; // Removed 'type' to ensure it's available at runtime
import * as XLSX from 'xlsx';
import { NotificationLog } from './entities/notification-log.entity';
import { NotificationTemplate } from './entities/notification-template.entity';

@Injectable()
export class AppointmentsService {
  constructor(
    @InjectRepository(Appointment) private appointmentRepo: Repository<Appointment>,
    @InjectRepository(SalonService) private serviceRepo: Repository<SalonService>,
    @InjectQueue('notifications') private readonly notificationQueue: Queue,
    @InjectRepository(NotificationLog) private logRepo: Repository<NotificationLog>,
    @InjectRepository(NotificationTemplate) private templateRepo: Repository<NotificationTemplate>,
  ) {}

  async getTemplates() {
    return this.templateRepo.find();
  }

  async getLogs() {
    return this.logRepo.find({ order: { createdAt: 'DESC' } });
  }

  // --- IMPROVED BULK UPLOAD ---
  async processBulkUpload(fileBuffer: Buffer, templateId: string) {
    console.log(`[Service] Starting Excel parsing for Template: ${templateId}`);

    const template = await this.templateRepo.findOneBy({ id: templateId });
    if (!template) throw new NotFoundException('Notification Template not found');

    // 1. Read the Excel File
    const workbook = XLSX.read(fileBuffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

    console.log(`[Service] Found ${data.length} rows in Excel file.`);

    // 2. Add to Queue with Validation
    for (const row of data as any[]) {
      // Check if row has required data (case-insensitive check or just lowercase)
      const email = row.email || row.Email;
      const time = row.time || row.Time;

      if (!email) {
        console.warn(`[Service] Skipping row: Email is missing.`);
        continue;
      }

      await this.notificationQueue.add('send-bulk-notification', {
        email: email,
        time: time || 'Not specified',
        templateName: template.name,
      });

      console.log(`[Service] Job added to queue for: ${email}`);
    }

    return { message: `${data.length} notifications queued successfully.` };
  }

  // --- CORE APPOINTMENT METHODS ---

  async findAllServices() {
    return this.serviceRepo.find();
  }

  async findAllAppointments() {
    return this.appointmentRepo.find({ relations: ['user', 'service'] });
  }

  async getAvailableSlots(dateStr: string, serviceId: string) {
    const service = await this.serviceRepo.findOneBy({ id: serviceId });
    if (!service) throw new NotFoundException('Service not found');

    const dayStart = new Date(dateStr);
    dayStart.setHours(9, 0, 0, 0);
    const dayEnd = new Date(dateStr);
    dayEnd.setHours(18, 0, 0, 0);

    const existing = await this.appointmentRepo.find({
      where: { startTime: Between(dayStart, dayEnd) },
    });

    const slots: { start: Date; end: Date }[] = []; 
    let current = new Date(dayStart);

    while (current.getTime() + service.duration * 60000 <= dayEnd.getTime()) {
      const slotEnd = new Date(current.getTime() + service.duration * 60000);
      const isBreak = current.getHours() >= 12 && current.getHours() < 14;
      const hasOverlap = existing.some(b => 
        (current < b.endTime && slotEnd > b.startTime)
      );

      if (!isBreak && !hasOverlap) {
        slots.push({ start: new Date(current), end: slotEnd });
      }
      current.setMinutes(current.getMinutes() + 30);
    }
    return slots;
  }

  async create(userId: string, dto: CreateAppointmentDto) {
    const service = await this.serviceRepo.findOneBy({ id: dto.serviceId });
    if (!service) throw new NotFoundException('Service not found');

    const start = new Date(dto.startTime);
    const end = new Date(start.getTime() + service.duration * 60000);

    if (start.getHours() >= 12 && start.getHours() < 14) {
        throw new BadRequestException('Cannot book during break (12 PM - 2 PM)');
    }

    const overlap = await this.appointmentRepo.findOne({
      where: { startTime: LessThan(end), endTime: MoreThan(start) },
    });
    if (overlap) throw new BadRequestException('Slot already taken');

    const appointment = this.appointmentRepo.create({
      startTime: start,
      endTime: end,
      user: { id: userId } as any,
      service: service,
    });
    return this.appointmentRepo.save(appointment);
  }

  async update(id: string, startTime: string) {
    const appt = await this.appointmentRepo.findOne({ where: { id }, relations: ['service'] });
    if (!appt) throw new NotFoundException();

    const start = new Date(startTime);
    const end = new Date(start.getTime() + appt.service.duration * 60000);

    const overlap = await this.appointmentRepo.findOne({
        where: { id: Not(id), startTime: LessThan(end), endTime: MoreThan(start) },
    });
    if (overlap) throw new BadRequestException('New slot overlaps with existing booking');

    appt.startTime = start;
    appt.endTime = end;
    return this.appointmentRepo.save(appt);
  }
}