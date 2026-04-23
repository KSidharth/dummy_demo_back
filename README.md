
# Hike Evaluation Backend

TypeScript REST API built with Node.js, Express, Drizzle ORM, and PostgreSQL for the Employee Hike Evaluation System.

## Tech Stack

- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL 15+ with Drizzle ORM
- **Authentication:** JWT with bcrypt password hashing
- **AI Integration:** Anthropic Claude API via official SDK
- **Validation:** Zod schemas

## Prerequisites

- Node.js 18+ and npm/yarn/pnpm
- PostgreSQL 15+ instance running locally or remotely
- Anthropic API key (sign up at https://console.anthropic.com)

## Installation

```bash
# Install dependencies
npm install

# or
yarn install
```

## Environment Configuration

Copy `.env.example` to `.env` and configure all required variables:

```bash
cp .env.example .env
```

Required environment variables:
- `DATABASE_URL` — PostgreSQL connection string (e.g., `postgresql://user:password@localhost:5432/hike_evaluation`)
- `JWT_SECRET` — Secret key for signing JWT tokens (use a strong random string in production)
- `ANTHROPIC_API_KEY` — Your Anthropic API key for Claude AI integration
- `PORT` — Server port (default: 3000)
- `CORS_ORIGIN` — Allowed frontend origin (default: http://localhost:5173 for Vite dev server)
- `JWT_EXPIRES_IN` — Token expiration time (default: 24h)

## Database Setup

1. Create a PostgreSQL database:
```sql
CREATE DATABASE hike_evaluation;
```

2. Run Drizzle migrations to create all required tables:
```bash
npm run db:push
```

This will create the following tables:
- `manager` — Manager user accounts with bcrypt-hashed passwords
- `employee` — Employee user accounts with bcrypt-hashed passwords
- `project` — Fixed list of projects (A–D)
- `team` — Fixed list of teams (A–D)
- `hikes_data` — Audit table storing all hike submissions and AI-computed statistics

3. Seed initial data (projects, teams, and default test users):
The seed script runs automatically on server startup. Default test credentials:
- **Manager:** `manager@example.com` / `password123`
- **Employee:** `employee@example.com` / `password123`

## Running the Server

**Development mode (with hot reload):**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

The API will be available at `http://localhost:3000` (or your configured PORT).

## API Structure

### Authentication Endpoints
- `POST /api/auth/manager/login` — Manager login with email/password
- `POST /api/auth/employee/login` — Employee login with email/password

### Reference Data Endpoints (JWT required)
- `GET /api/projects` — List all projects (A–D)
- `GET /api/teams` — List all teams (A–D)

### Hike Management Endpoints (JWT required)
- `POST /api/hikes` — Submit 10 hike values (manager role only), invoke AI agent, persist to DB
- `GET /api/hikes?project=X&team=Y` — Retrieve hike records (employee role only)

### Health Check
- `GET /health` — Server health status

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── env.ts                 # Environment validation with Zod
│   ├── db/
│   │   ├── connection.ts          # Drizzle DB client setup
│   │   ├── schema.ts              # Drizzle ORM schema definitions
│   │   └── seed.ts                # Database seeding script
│   ├── middleware/
│   │   ├── auth.ts                # JWT authentication & role-based guards
│   │   └── validation.ts          # Zod schema validation middleware
│   ├── routes/
│   │   ├── auth.routes.ts         # Authentication endpoints
│   │   ├── project.routes.ts      # Project lookup endpoints
│   │   ├── team.routes.ts         # Team lookup endpoints
│   │   └── hike.routes.ts         # Hike submission & retrieval endpoints
│   ├── services/
│   │   ├── auth.service.ts        # User authentication & JWT generation
│   │   ├── project.service.ts     # Project data access
│   │   ├── team.service.ts        # Team data access
│   │   ├── ai.service.ts          # Anthropic AI agent orchestration
│   │   └── hike.service.ts        # Hike submission & retrieval logic
│   ├── types/
│   │   ├── dtos.ts                # TypeScript DTOs for request/response contracts
│   │   └── express.d.ts           # Express Request type augmentation
│   ├── validators/
│   │   ├── auth.ts                # Zod schemas for auth requests
│   │   └── hikes.ts               # Zod schemas for hike requests
│   └── index.ts                   # Express app setup & server entry point
├── package.json
├── tsconfig.json
├── drizzle.config.ts              # Drizzle Kit configuration
└── .env.example
```

## Key Features

- **Role-Based Access Control:** Separate authentication flows for managers and employees with JWT-based session management
- **Input Validation:** All inputs validated at both frontend (client-side) and backend (server-side) using Zod schemas
- **AI-Powered Statistics:** All hike calculations performed exclusively by Anthropic Claude AI agent — no hardcoded arithmetic fallback
- **Secure Password Storage:** Passwords hashed with bcrypt (10 rounds) and never stored in plain text
- **Audit Trail:** Every hike submission immutably persisted to `hikes_data` table with manager ID, timestamp, and AI-computed results
- **SQL Injection Protection:** Drizzle ORM with parameterized queries; all project/team lookups validated before DB operations

## Development Notes

- The backend automatically seeds reference data (projects A–D, teams A–D, and test users) on first startup
- JWT tokens expire after 24 hours by default (configurable via `JWT_EXPIRES_IN`)
- CORS is configured to accept requests only from the configured `CORS_ORIGIN` (default: Vite dev server at localhost:5173)
- All API errors return a consistent JSON structure with `success: false`, `statusCode`, `message`, `timestamp`, and `path`
- The Anthropic AI agent is invoked synchronously during hike submission; ensure API key has sufficient quota

## Security Considerations

- **Never commit `.env` to version control** — sensitive credentials (DB password, JWT secret, API keys) must be kept secure
- Use strong, randomly-generated `JWT_SECRET` in production (minimum 32 characters)
- Rotate API keys and database credentials periodically
- In production, run behind a reverse proxy (NGINX, Cloudflare) with rate limiting enabled
- Enable HTTPS/TLS for all external API communication
- Devolped using SDLC
