import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 1. Enable Global Validation
  // This ensures that our DTOs (like RegisterDto) actually validate the input data.
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // 2. Enable CORS
  // Required so your Frontend (Next.js) can make requests to this API.
  app.enableCors();

  // 3. Setup Swagger API Documentation
  const config = new DocumentBuilder()
    .setTitle('Salon Booking API')
    .setDescription('Technical Task: Appointment & Time Slot Management System')
    .setVersion('1.0')
    .addBearerAuth() // Allows you to test protected routes by entering your JWT token
    .build();
    
  const document = SwaggerModule.createDocument(app, config);
  
  // This sets the documentation URL to http://localhost:3001/api
  SwaggerModule.setup('api', app, document);

  // 4. Start the Server
  const port = process.env.PORT || 3001;
  await app.listen(port);
  
  console.log(`\n🚀 Backend Server is running!`);
  console.log(`📄 API Documentation: http://localhost:3001/api\n`);
}
bootstrap();