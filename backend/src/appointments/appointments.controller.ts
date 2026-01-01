import { Controller, Get, Post, Body, Query, UseGuards, Request, Patch, Param } from '@nestjs/common';
import { AppointmentsService } from './appointments.service';
import { CreateAppointmentDto } from './dto/create-appointment.dto';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Express } from 'express';

@ApiTags('appointments')
@Controller('appointments')
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Get('templates')
  @ApiOperation({ summary: 'Get all notification templates' })
  getTemplates() {
    return this.appointmentsService.getTemplates();
  }

  @Get('logs')
  @ApiOperation({ summary: 'Get all notification logs' })
  getLogs() {
    return this.appointmentsService.getLogs();
  }

  @Post('bulk-upload')
  @ApiOperation({ summary: 'Upload Excel for bulk notifications' })
  @UseInterceptors(FileInterceptor('file'))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('templateId') templateId: string
  ) {
    return this.appointmentsService.processBulkUpload(file.buffer, templateId);
  }

  @Get('services')
  @ApiOperation({ summary: 'List all available salon services' })
  getServices() {
    return this.appointmentsService.findAllServices();
  }

  @Get('available-slots')
  @ApiOperation({ summary: 'Get free time slots for a date and service' })
  getSlots(@Query('date') date: string, @Query('serviceId') serviceId: string) {
    return this.appointmentsService.getAvailableSlots(date, serviceId);
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Book a new appointment' })
  create(@Request() req, @Body() dto: CreateAppointmentDto) {
    return this.appointmentsService.create(req.user.userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all appointments' })
  findAll() {
    return this.appointmentsService.findAllAppointments();
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update appointment time' })
  update(@Param('id') id: string, @Body('startTime') startTime: string) {
    return this.appointmentsService.update(id, startTime);
  }
}