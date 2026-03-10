# Task Management API

A RESTful API for task management with user authentication, real-time updates via WebSocket, and file attachment support.

## Features

### Core Features (Part 1)
- **User Authentication**
  - User registration with password hashing (bcrypt)
  - Login with JWT token generation
  - Access token and refresh token pattern
  - Token refresh endpoint
  - Logout with token invalidation

- **Task Management**
  - Create, read, update, and delete tasks
  - Task filtering by status, priority, and assignee
  - Pagination support (page and limit parameters)
  - Sorting by various fields (createdAt, dueDate, priority, etc.)
  - Authorization (users can only access their created or assigned tasks)

- **Database Design**
  - PostgreSQL with TypeORM
  - Proper indexing on frequently queried fields
  - One-to-many relationships (User → Tasks, Task → Attachments)
  - Foreign key constraints for referential integrity

### Advanced Features (Part 2)

- **File Attachments (Option A)**
  - Upload file attachments to tasks (max 5MB)
  - Stream-based file handling
  - File type validation
  - List attachments for a task
  - Delete attachments

- **Real-time Updates (Option B)**
  - WebSocket server for real-time task updates
  - Authenticated WebSocket connections
  - Automatic broadcasting of task changes to relevant users
  - Connection heartbeat/ping-pong mechanism

### Quality & DevOps (Part 3 & 4)

- **Testing**
  - Unit tests for utility functions (password hashing, JWT)
  - Jest test framework with TypeScript support
  - Code coverage reporting

- **Code Quality**
  - TypeScript with strict mode
  - Input validation using express-validator
  - Error handling middleware
  - Security headers with Helmet
  - CORS configuration

- **Deployment**
  - Multi-stage Dockerfile for optimized builds
  - Docker Compose for local development
  - Health check endpoint
  - Graceful shutdown handling

## Tech Stack

- **Runtime**: Node.js 22
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT (jsonwebtoken)
- **Password Hashing**: bcryptjs
- **Validation**: express-validator
- **File Upload**: Multer
- **Real-time**: WebSocket (ws)
- **Testing**: Jest
- **Security**: Helmet, CORS

## Project Structure

```
src/
├── config/           # Configuration files (database, multer)
├── entities/         # TypeORM entities (User, Task, RefreshToken, Attachment)
├── controllers/      # Request handlers
├── services/         # Business logic
├── routes/           # API routes
├── middlewares/      # Auth, validation, error handling
├── utils/            # Utility functions (JWT, password)
├── types/            # TypeScript type definitions
├── app.ts           # Express app setup
└── index.ts         # Server entry point

tests/
├── unit/            # Unit tests
└── integration/     # Integration tests (to be added)
```

## Getting Started

### Prerequisites

- Node.js 22 or higher
- PostgreSQL 16 or higher
- Docker and Docker Compose (optional, for containerized setup)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd poc-test-interview
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration. See [Environment Variables](#environment-variables) section.

4. Start PostgreSQL (if not using Docker):
```bash
# Make sure PostgreSQL is running and create the database
psql -U postgres -c "CREATE DATABASE taskmanager;"
```

### Running the Application

#### Option 1: Local Development

```bash
# Start the development server with hot reload
npm run dev
```

The server will start on `http://localhost:3000`

#### Option 2: Using Docker Compose

```bash
# Build and start all services
docker-compose up --build

# Run in detached mode
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop services
docker-compose down
```

#### Option 3: Production Build

```bash
# Build the TypeScript code
npm run build

# Start the production server
npm start
```

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Server Configuration
NODE_ENV=development
PORT=3000

# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskmanager
DB_USER=postgres
DB_PASSWORD=postgres

# JWT Configuration
JWT_ACCESS_SECRET=your_access_token_secret_here
JWT_REFRESH_SECRET=your_refresh_token_secret_here
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# File Upload Configuration
MAX_FILE_SIZE=5242880  # 5MB in bytes
UPLOAD_DIR=./uploads

# CORS Configuration
CORS_ORIGIN=http://localhost:3000
```

**Important**: Change the JWT secrets in production!

## API Documentation

### Base URL
```
http://localhost:3000/api
```

### Authentication Endpoints

#### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Response (201):
```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {
    "id": "uuid",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Refresh Token
```http
POST /api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

#### Logout
```http
POST /api/auth/logout
Content-Type: application/json

{
  "refreshToken": "eyJhbGc..."
}
```

### Task Endpoints

All task endpoints require authentication. Include the access token in the Authorization header:
```
Authorization: Bearer <access_token>
```

#### Create Task
```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json

{
  "title": "Complete project documentation",
  "description": "Write comprehensive API documentation",
  "status": "pending",
  "priority": "high",
  "assigneeId": "uuid-of-assignee",
  "dueDate": "2024-12-31T23:59:59Z"
}
```

#### Get Tasks (with filtering and pagination)
```http
GET /api/tasks?status=pending&priority=high&page=1&limit=10&sortBy=dueDate&sortOrder=ASC
Authorization: Bearer <token>
```

Query Parameters:
- `status`: pending | in_progress | completed
- `priority`: low | medium | high
- `assignee`: UUID of assignee
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10, max: 100)
- `sortBy`: createdAt | updatedAt | dueDate | priority | status
- `sortOrder`: ASC | DESC

Response (200):
```json
{
  "tasks": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

#### Get Task by ID
```http
GET /api/tasks/:id
Authorization: Bearer <token>
```

#### Update Task
```http
PATCH /api/tasks/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "in_progress",
  "priority": "medium"
}
```

#### Delete Task
```http
DELETE /api/tasks/:id
Authorization: Bearer <token>
```

### Attachment Endpoints

#### Upload Attachment
```http
POST /api/tasks/:id/attachments
Authorization: Bearer <token>
Content-Type: multipart/form-data

file: <binary file data>
```

Supported file types:
- Images: JPEG, PNG, GIF
- Documents: PDF, DOC, DOCX
- Text: TXT

Max file size: 5MB

#### Get Attachments
```http
GET /api/tasks/:id/attachments
Authorization: Bearer <token>
```

#### Delete Attachment
```http
DELETE /api/tasks/attachments/:attachmentId
Authorization: Bearer <token>
```

### Health Check
```http
GET /health
```

Response (200):
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## WebSocket Connection

Connect to the WebSocket server for real-time task updates:

```
ws://localhost:3000/ws?token=<access_token>
```

### WebSocket Events

**Connection Success:**
```json
{
  "type": "connection",
  "message": "Connected to task updates"
}
```

**Task Update:**
```json
{
  "type": "task_update",
  "event": "created | updated | deleted",
  "task": {
    "id": "uuid",
    "title": "Task title",
    ...
  }
}
```

### WebSocket Client Example (JavaScript)

```javascript
const token = 'your_access_token';
const ws = new WebSocket(`ws://localhost:3000/ws?token=${token}`);

ws.onopen = () => {
  console.log('Connected to WebSocket');
};

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};

ws.onerror = (error) => {
  console.error('WebSocket error:', error);
};

ws.onclose = () => {
  console.log('Disconnected from WebSocket');
};
```

## Testing

Run the test suite:

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm test -- --coverage
```

Current test coverage focuses on:
- Password hashing and comparison
- JWT token generation and verification

## Security Considerations

This API implements several security best practices:

1. **Password Security**
   - Passwords are hashed using bcrypt with salt rounds
   - Never stored in plain text

2. **JWT Security**
   - Separate access and refresh tokens
   - Short-lived access tokens (15 minutes)
   - Refresh token rotation on use
   - Token invalidation on logout

3. **Input Validation**
   - All inputs validated using express-validator
   - Type checking and sanitization
   - UUID validation for IDs

4. **Authorization**
   - Users can only access their own tasks or assigned tasks
   - Only task creators can delete tasks
   - Middleware-based authentication

5. **HTTP Security Headers**
   - Helmet.js for security headers
   - CORS configuration

6. **File Upload Security**
   - File type validation
   - File size limits
   - Stream-based processing to prevent memory overflow

7. **SQL Injection Prevention**
   - TypeORM parameterized queries
   - No raw SQL with user input

8. **Rate Limiting** (Recommended for production)
   - Not implemented in this version
   - Should add express-rate-limit for production

9. **HTTPS** (Recommended for production)
   - Use reverse proxy (nginx) with SSL/TLS
   - All traffic should be encrypted

## Scalability Considerations

### Current Architecture
- Stateless API design (horizontally scalable)
- Database connection pooling
- Indexed database queries

### Recommendations for 10k+ Concurrent Users

1. **Load Balancing**
   - Deploy multiple app instances behind a load balancer (nginx, AWS ALB)
   - Use sticky sessions for WebSocket connections

2. **Database Optimization**
   - Read replicas for read-heavy operations
   - Connection pooling (already implemented with TypeORM)
   - Database query optimization and proper indexing
   - Consider database sharding for massive scale

3. **Caching Layer**
   - Redis for session storage and caching
   - Cache frequently accessed data (user profiles, common queries)
   - Reduce database load

4. **WebSocket Scaling**
   - Use Redis Pub/Sub for cross-instance WebSocket messaging
   - Implement Socket.io with Redis adapter for distributed WebSocket support

5. **File Storage**
   - Move to cloud storage (AWS S3, Google Cloud Storage)
   - Implement CDN for file delivery
   - Generate signed URLs for secure file access

6. **Message Queue**
   - Add Bull/BullMQ for background jobs
   - Process file uploads asynchronously
   - Send notifications via queue

7. **Monitoring & Logging**
   - Implement application monitoring (DataDog, New Relic)
   - Centralized logging (ELK stack, CloudWatch)
   - Set up alerts for performance degradation

8. **Rate Limiting**
   - Implement rate limiting per user/IP
   - Protect against DDoS and abuse

9. **Database Migration**
   - Consider NoSQL for specific use cases (chat, notifications)
   - Polyglot persistence approach

## Production Deployment Checklist

- [ ] Change all default secrets in environment variables
- [ ] Enable HTTPS with valid SSL certificates
- [ ] Implement rate limiting
- [ ] Set up database backups
- [ ] Configure proper logging and monitoring
- [ ] Set up error tracking (Sentry, Rollbar)
- [ ] Implement health checks and readiness probes
- [ ] Configure database connection pooling
- [ ] Set up CI/CD pipeline
- [ ] Implement automated testing in pipeline
- [ ] Use environment-specific configurations
- [ ] Set up database migrations in deployment pipeline

## Known Limitations & Future Improvements

1. **Testing Coverage**
   - Need integration tests for API endpoints
   - WebSocket connection tests
   - File upload tests
   - More edge case coverage

2. **Background Jobs**
   - Task escalation for overdue high-priority tasks not implemented
   - Could add Bull/BullMQ for job scheduling

3. **GraphQL Support**
   - Not implemented (was Option D)
   - Could add Apollo Server alongside REST API

4. **API Documentation**
   - Could generate OpenAPI/Swagger documentation
   - Interactive API explorer

5. **Observability**
   - Add structured logging
   - Metrics collection (Prometheus)
   - Distributed tracing

## License

ISC

## Author

Mid-level Developer completing Node.js Technical Challenge
