# Node.js Technical Challenge

## Overview

Build a **Task Management API** with user authentication, real-time updates, and file uploads. This challenge evaluates your knowledge across the Node.js technical rubrics: async programming, API design, database modeling, error handling, and deployment practices.

**Time allocation:** 3-4 hours for take-home, or 60 min for live coding (with reduced scope)

---

## Requirements

### Part 1: Core API (Required)

Build a REST API with the following features:

#### 1. User Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login and receive JWT + refresh token
- `POST /api/auth/refresh` - Refresh access token using refresh token
- `POST /api/auth/logout` - Invalidate refresh token

**Evaluation focus:**
- JWT implementation with access/refresh token pattern
- Password hashing (bcrypt)
- Proper HTTP status codes (201, 400, 401, 403)
- Input validation and sanitization

#### 2. Task Management
- `GET /api/tasks` - List tasks with pagination and filtering
  - Support query params: `?status=pending&assignee=userId&page=1&limit=10`
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/:id` - Get task details
- `PATCH /api/tasks/:id` - Update task (partial updates)
- `DELETE /api/tasks/:id` - Delete task

**Task model:**
```typescript
{
  id: string
  title: string
  description: string
  status: 'pending' | 'in_progress' | 'completed'
  priority: 'low' | 'medium' | 'high'
  assigneeId: string | null
  creatorId: string
  dueDate: Date | null
  createdAt: Date
  updatedAt: Date
}
```

**Evaluation focus:**
- RESTful design principles
- Authorization (users can only modify their own tasks or assigned tasks)
- Cursor or offset pagination
- Query filtering and sorting
- Error handling middleware
- Request validation (use Joi, Zod, or similar)

#### 3. Database Design
- Use PostgreSQL or MongoDB
- Implement proper indexing on frequently queried fields
- Write migrations (if using SQL)
- Demonstrate one-to-many relationship (User → Tasks)

**Evaluation focus:**
- Schema design (normalization for SQL, embedding vs referencing for NoSQL)
- Index strategy
- Foreign key constraints / referential integrity
- Migration files (up/down pattern)

---

### Part 2: Advanced Features (Choose at least 2)

#### Option A: File Attachments
- `POST /api/tasks/:id/attachments` - Upload file attachment (max 5MB)
- `GET /api/tasks/:id/attachments` - List attachments for a task
- Use streams for file upload (don't buffer entire file in memory)
- Store files in local filesystem or cloud storage (S3-compatible)

**Evaluation focus:**
- Stream handling and backpressure
- File validation (type, size)
- Proper cleanup on errors
- Signed URLs for secure downloads (if using cloud storage)

#### Option B: Real-time Updates (WebSocket/SSE)
- Implement Server-Sent Events or WebSocket endpoint
- Broadcast task status changes to connected clients
- Support room-based subscriptions (e.g., only tasks assigned to current user)

**Evaluation focus:**
- Event-driven architecture
- EventEmitter or pub/sub pattern
- Connection state management
- Error recovery for disconnections

#### Option C: Background Job Processing
- Implement automatic task escalation: if a high-priority task is not completed within 24h of due date, send notification
- Use a job queue (Bull, BullMQ, or simple setTimeout for demo purposes)
- Expose `GET /api/jobs/stats` endpoint showing queue health

**Evaluation focus:**
- Async job patterns
- Retry logic and error handling
- Concurrency control
- Job scheduling and persistence

#### Option D: Advanced Querying with GraphQL
- Expose a GraphQL endpoint alongside REST API
- Implement queries: `tasks`, `task(id)`
- Implement mutations: `createTask`, `updateTask`
- Solve N+1 query problem using DataLoader

**Evaluation focus:**
- Schema design
- Resolver patterns
- DataLoader for batch loading
- Error handling in GraphQL context

---

### Part 3: Testing & Code Quality (Required)

- Write unit tests for at least 2 business logic functions
- Write integration tests for at least 2 API endpoints (with test database)
- Achieve >70% code coverage
- Use TypeScript with strict mode or JSDoc with type checking
- Include a `.env.example` file with all required environment variables

**Evaluation focus:**
- Test structure and coverage
- Mocking strategies (database, external services)
- Type safety
- Code organization and separation of concerns

---

### Part 4: Deployment & DevOps (Required)

- Create a `Dockerfile` with multi-stage build
- Create a `docker-compose.yml` for local development (app + database)
- Include health check endpoint: `GET /health`
- Document how to run the app locally in README

**Optional (bonus):**
- Add a GitHub Actions or GitLab CI pipeline
- Include linting and formatting (ESLint + Prettier)
- Generate OpenAPI/Swagger documentation

**Evaluation focus:**
- Docker best practices (layer caching, distroless/alpine base)
- Environment-based configuration
- Container orchestration understanding
- CI/CD pipeline structure

---

## Deliverables

1. **GitHub repository** with:
   - Source code
   - README with setup instructions
   - Environment variable documentation
   - API documentation (inline comments or OpenAPI spec)

2. **Be prepared to discuss:**
   - Why you chose your framework (Express, Fastify, NestJS, etc.)
   - How you would scale this to handle 10k concurrent users
   - How you would implement rate limiting and prevent abuse
   - How you would monitor this API in production
   - Security considerations (SQL injection, XSS, CSRF, etc.)

---

## Evaluation Criteria

Based on the Technical Skill Rubrics:

| Area | Weight | What we're looking for |
|------|--------|------------------------|
| **Node.js Fundamentals** | 25% | Event loop understanding, async patterns, streams, module system |
| **API REST & Integration** | 20% | RESTful design, status codes, auth/authz, validation, error handling |
| **System Design** | 20% | Scalability thinking, data modeling, caching strategy, trade-off discussions |
| **Databases** | 15% | Schema design, indexing, transactions, query optimization |
| **Docker & Deployment** | 10% | Dockerfile quality, compose setup, health checks, env management |
| **Cloud & Infrastructure** | 10% | (Bonus) Cloud storage integration, observability, logging |

---

## Tech Stack Recommendations

You're free to choose, but here are common options:

- **Framework:** Express, Fastify, NestJS, Koa
- **Database:** PostgreSQL + pg/Knex/TypeORM, or MongoDB + Mongoose
- **Validation:** Zod, Joi, class-validator
- **Testing:** Jest, Vitest, Supertest
- **Language:** TypeScript (preferred) or JavaScript with JSDoc

---

## Notes

- **For take-home:** Aim to complete Parts 1, 2 (2 options), 3, and 4
- **For live coding (60 min):** Focus on Part 1 (auth + basic CRUD) and demonstrate thinking process. Skip advanced features and full test coverage.
- This is not a trick challenge — we want to see clean, production-ready code, not over-engineered solutions
- Ask clarifying questions if anything is ambiguous
- Document your assumptions in the README
