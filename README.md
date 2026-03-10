# ElectroTech — Technical Support System

A full-stack ticket management system for two levels of technical support (L1 and L2).

## Stack

- **Backend:** Node.js, Express
- **Database:** PostgreSQL (Docker)
- **Auth:** JWT + bcrypt (hash + salt)
- **Frontend:** Vanilla HTML/CSS/JavaScript

## Project Structure

```
src/
  config/         Database connection
  repositories/   SQL queries (data layer)
  services/       Business logic
  middleware/      JWT authentication
  controllers/    Request/response handlers
  routes/         API route definitions
  database/       Schema and seed scripts
  server.js       Entry point

public/
  index.html      Single-page frontend
  css/styles.css
  js/app.js
```

## Setup

### 1. Start the database

```bash
docker-compose up -d
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

The `.env` file is already set up for the Docker container:

```
DB_USER=admin
DB_HOST=localhost
DB_NAME=soporte_tecnico
DB_PASSWORD=password123
DB_PORT=5432
JWT_SECRET=electrotech_super_secret_key_2026
SALT_ROUNDS=12
PORT=3000
```

### 4. Run the database seed

This creates all tables and inserts test data:

```bash
npm run seed
```

### 5. Start the server

```bash
npm start
```

Open `http://localhost:3000` in your browser.

## Test Credentials

| Role | Email | Password |
|------|-------|----------|
| L1 | carlos.mendez@electrotech.com | l1pass123 |
| L1 | ana.garcia@electrotech.com | l1pass456 |
| L2 | roberto.fuentes@electrotech.com | l2pass123 |
| L2 | maria.rodriguez@electrotech.com | l2pass456 |

## How It Works

- **L1 agents** can create tickets, view all tickets, escalate to L2, add comments, and change ticket status.
- **L2 agents** can only see escalated tickets (level 2), add comments, and close tickets.
- Tickets are never deleted — a soft delete pattern marks records with a `deleted_at` timestamp.
- Passwords use bcrypt with a unique salt per user (hash + salt stored separately).

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | /api/auth/login | Login |
| POST | /api/auth/register | Register agent |
| GET | /api/tickets | List tickets (filtered by role) |
| POST | /api/tickets | Create ticket |
| GET | /api/tickets/:id | Get ticket detail |
| PATCH | /api/tickets/:id/status | Update ticket status |
| PATCH | /api/tickets/:id/escalate | Escalate to L2 |
| GET | /api/tickets/:id/comments | Get comments |
| POST | /api/tickets/:id/comments | Add comment |
| GET | /api/customers | List customers |
| GET | /api/products | List products |
| GET | /api/products/by-customer/:nit | Products by customer |
