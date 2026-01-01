This is a professional, high-quality README.md designed for your project. It not only explains how to run the code but also highlights the advanced patterns you used (SOLID, Queues, Sockets), which will impress the reviewers.

Salon Pro: Appointment & Bulk Management System

Salon Pro is a high-performance, full-stack application built to manage salon service bookings and asynchronous bulk notifications. This project was developed as a technical task for a Mid-Level Node.js Developer role, focusing on scalable architecture, background job processing, and real-time user updates.

Architecture Overview

The system follows a decoupled architecture:

Backend: A robust NestJS API using TypeORM and PostgreSQL.

Frontend: A modern, high-contrast Next.js dashboard styled with Tailwind CSS.

Processing Layer: BullMQ with Redis for handling heavy Excel processing without blocking the main thread.

Real-time Layer: Socket.io for pushing live processing updates to the UI.

Core Features
1. Smart Appointment Management

Dynamic Availability: Generates available slots based on service duration.

Business Rules: Automatically blocks the 12:00 PM – 2:00 PM break period.

Conflict Prevention: Prevents overlapping bookings using database-level checks.

2. User Authentication & Security

JWT Strategy: Secure, stateless authentication.

Verification Workflow: New users must verify their accounts via a unique token-link (logged to the console for development).

3. Asynchronous Bulk Notifications (The "Mid-Level" Proof)

Excel Parsing: Users can upload .xlsx files containing hundreds of appointments.

Queueing: Each notification is queued in Redis and processed by a background worker with a simulated 2-second delay.

Live Monitoring: A WebSocket-powered table shows the "Success/Failure" status of each job in real-time.

4. Professional API Documentation

Full Swagger/OpenAPI integration for easy endpoint testing.

Tech Stack
Layer	Technology
Backend	NestJS (TypeScript), TypeORM
Frontend	Next.js 14 (App Router), Lucide Icons
Database	PostgreSQL
Queue/Cache	Redis + BullMQ
Real-time	Socket.io
Styling	Tailwind CSS (Minimalist B&W Theme)
Getting Started
1. Prerequisites

Docker Desktop installed.

Node.js (v18 or higher) installed.

2. Infrastructure Setup

From the root directory, start the database and Redis:

code
Bash
download
content_copy
expand_less
docker-compose up -d
3. Backend Configuration
code
Bash
download
content_copy
expand_less
cd backend
npm install

Create a .env file in the backend folder:

code
Env
download
content_copy
expand_less
PORT=3001
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USER=user
DATABASE_PASSWORD=password
DATABASE_NAME=salon_booking
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=PERMANENT_SECRET_KEY_123

Run the server:

code
Bash
download
content_copy
expand_less
npm run start:dev

Note: The system will automatically seed Services and Notification Templates on the first run.

4. Frontend Configuration
code
Bash
download
content_copy
expand_less
cd frontend
npm install
npm run dev

Open http://localhost:3000.

Testing the Workflow

Register: Go to /register and create an account.

Verify: Check your VS Code Terminal, copy the VERIFICATION LINK, and paste it into your browser.

Login: Sign in at /login.

Book: Navigate to the Appointments page, pick a service/date, and book a slot.

Bulk Upload:

Go to Bulk Notifications.

Upload an Excel file with email and time headers.

Watch the Live Status Logs update automatically via Sockets.

Learning Points (For Developers)

SOLID Principles: Logic is strictly separated into Services (Business), Controllers (Routing), and Gateways (Sockets).

Graceful Degradation: The UI handles loading states and "Unauthorized" sessions gracefully.

Queue Reliability: Even if the backend crashes, Redis preserves the jobs to ensure no notification is lost.

Collaborators

For this specific technical task, access has been granted to:

bijendra.manandhar@ekbana.info

chattanpaudel@gmail.com

Created by Ravi Pajiyar as a Technical Task Submission.