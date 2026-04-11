# TicketFlow

AI-powered customer ticket management system. Tickets are automatically classified by category and priority using Google Gemini AI.

## Tech Stack

- Next.js 15.5 (App Router)
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL
- NextAuth.js (JWT)
- Google Gemini AI (2.5 Flash Lite)
- Docker

## Setup

### Prerequisites

- Node.js 18+
- Docker Desktop

### Installation

1. Clone the repo

```bash
git clone https://github.com/sohelreza/ticket-management.git
cd ticket-management
```

2. Install dependencies

```bash
npm install
```

3. Copy env file and update values

```bash
cp .env.example .env
```

4. Start PostgreSQL with Docker

```bash
docker compose up -d
```

5. Generate Prisma client and push schema

```bash
npx prisma generate
npx prisma db push
```

6. Seed the database

```bash
npx ts-node --compiler-options "{\"module\":\"CommonJS\"}" prisma/seed.ts
```

7. Start dev server

```bash
npm run dev
```

Open http://localhost:3000

### Demo Accounts

| Role     | Email                   | Password    |
| -------- | ----------------------- | ----------- |
| Admin    | admin@ticketflow.com    | admin123    |
| Agent    | agent@ticketflow.com    | agent123    |
| Customer | customer@ticketflow.com | customer123 |

## Features

- Role-based access control (Admin, Agent, Customer)
- AI-powered ticket classification (category and priority)
- Admin dashboard with ticket stats
- User management (Admin only)
- Ticket status management and agent assignment
- Responsive layout

## Improvements

- Email notifications on ticket updates
- Ticket comments and activity log
- Pagination for ticket lists
- Advanced search and filtering
- Real-time updates with websockets
