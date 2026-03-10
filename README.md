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

Create a `.env` file in the root directory. You can use `.env.example` as a template:

```bash
cp .env.example .env
```

Then update the `.env` file with your actual values:
- `DB_PASSWORD` — your PostgreSQL password
- `JWT_SECRET` — a secure random string for token signing

**Important:** Never commit the `.env` file to version control. It is already listed in `.gitignore`.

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

Test credentials are printed to the console after running `npm run seed`. Use those credentials to log in to the system.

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
