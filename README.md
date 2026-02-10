# NestJS Redis Queue Engine

A high-throughput distributed job processing system built with NestJS and BullMQ, featuring a real-time Next.js monitoring dashboard.

## Tech Stack

- **Backend**: NestJS 11, BullMQ, Redis (ioredis), WebSockets (Socket.io), Swagger
- **Frontend**: Next.js 15, React 19, Tailwind CSS, Recharts, Socket.io-client
- **Infrastructure**: Redis 7 (Docker)

## Getting Started

### Prerequisites

- Node.js 20+
- Docker & Docker Compose

### 1. Start Redis

```bash
docker compose up -d
```

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run start:dev
```

The API will be available at `http://localhost:3001/api` and Swagger docs at `http://localhost:3001/api/docs`.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

The monitoring dashboard will be available at `http://localhost:3000`.

## API Endpoints

### Queues

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/queues` | List all queues with stats |
| POST | `/api/queues/:name/jobs` | Add a job to a queue |
| GET | `/api/queues/:name/jobs` | List jobs (filter by status) |
| GET | `/api/queues/:name/jobs/:id` | Get job details |
| DELETE | `/api/queues/:name/jobs/:id` | Remove a job |
| POST | `/api/queues/:name/jobs/:id/retry` | Retry a failed job |
| POST | `/api/queues/:name/pause` | Pause a queue |
| POST | `/api/queues/:name/resume` | Resume a queue |
| DELETE | `/api/queues/:name` | Clear all jobs in a queue |

### Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/overview` | Aggregated overview stats |
| GET | `/api/dashboard/queues/:name/metrics` | Per-queue metrics |
| GET | `/api/dashboard/throughput` | 24h throughput history |

## Architecture

```
Client -> REST API -> BullMQ Queue -> Redis -> Worker (Processor)
                |                                    |
                v                                    v
         WebSocket Gateway <--- Job Events --- Progress/Completion
                |
                v
         Next.js Dashboard (Real-time Updates)
```

## Default Queues

- **email** - Email sending jobs
- **report** - Report generation jobs
- **notification** - Push notification jobs

## Screenshot

![Dashboard](screenshot.png)
