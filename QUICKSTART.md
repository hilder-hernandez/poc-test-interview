# Quick Start Guide

## Option 1: Docker Compose (Recommended)

The easiest way to get started:

```bash
# Start all services (database + app)
docker-compose up

# The API will be available at http://localhost:3000
# Health check: http://localhost:3000/health
# WebSocket: ws://localhost:3000/ws?token=<your_token>
```

## Option 2: Local Development

### Prerequisites
- Node.js 22+
- PostgreSQL 16+

### Steps

1. **Install dependencies**
```bash
npm install
```

2. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env if needed
```

3. **Start PostgreSQL and create database**
```bash
psql -U postgres -c "CREATE DATABASE taskmanager;"
```

4. **Start development server**
```bash
npm run dev
```

The server will start on http://localhost:3000

## Testing the API

### 1. Register a user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

Response:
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

### 2. Create a task
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your_access_token>" \
  -d '{
    "title": "Complete project",
    "description": "Finish the task management API",
    "priority": "high",
    "dueDate": "2024-12-31T23:59:59Z"
  }'
```

### 3. Get all tasks
```bash
curl http://localhost:3000/api/tasks \
  -H "Authorization: Bearer <your_access_token>"
```

### 4. Get tasks with filters
```bash
curl "http://localhost:3000/api/tasks?status=pending&priority=high&page=1&limit=10" \
  -H "Authorization: Bearer <your_access_token>"
```

### 5. Upload file attachment
```bash
curl -X POST http://localhost:3000/api/tasks/<task_id>/attachments \
  -H "Authorization: Bearer <your_access_token>" \
  -F "file=@/path/to/your/file.pdf"
```

### 6. Connect to WebSocket
```javascript
const WebSocket = require('ws');

const token = 'your_access_token';
const ws = new WebSocket(`ws://localhost:3000/ws?token=${token}`);

ws.on('open', () => {
  console.log('Connected to WebSocket');
});

ws.on('message', (data) => {
  const message = JSON.parse(data);
  console.log('Received:', message);
});
```

## Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm test -- --coverage
```

## Building for Production

```bash
# Build TypeScript
npm run build

# Start production server
npm start
```

## Troubleshooting

### Database Connection Error
Make sure PostgreSQL is running and the database exists:
```bash
psql -U postgres -c "CREATE DATABASE taskmanager;"
```

### Port Already in Use
Change the PORT in your .env file:
```env
PORT=3001
```

### WebSocket Connection Failed
Make sure you're passing a valid access token in the query parameter:
```
ws://localhost:3000/ws?token=<valid_access_token>
```

## Next Steps

1. Read the full [README.md](./README.md) for complete API documentation
2. Check [IMPLEMENTATION_NOTES.md](./IMPLEMENTATION_NOTES.md) for technical details
3. Explore the codebase starting from `src/index.ts`
4. Try the WebSocket real-time updates
5. Test file upload functionality

## API Endpoints Summary

| Method | Endpoint | Auth Required | Description |
|--------|----------|---------------|-------------|
| POST | /api/auth/register | No | Register new user |
| POST | /api/auth/login | No | Login user |
| POST | /api/auth/refresh | No | Refresh access token |
| POST | /api/auth/logout | No | Logout user |
| GET | /api/tasks | Yes | List tasks with filters |
| POST | /api/tasks | Yes | Create new task |
| GET | /api/tasks/:id | Yes | Get task by ID |
| PATCH | /api/tasks/:id | Yes | Update task |
| DELETE | /api/tasks/:id | Yes | Delete task |
| POST | /api/tasks/:id/attachments | Yes | Upload file |
| GET | /api/tasks/:id/attachments | Yes | List attachments |
| DELETE | /api/tasks/attachments/:id | Yes | Delete attachment |
| GET | /health | No | Health check |

## Environment Variables Reference

```env
NODE_ENV=development
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=taskmanager
DB_USER=postgres
DB_PASSWORD=postgres
JWT_ACCESS_SECRET=your_secret
JWT_REFRESH_SECRET=your_secret
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
MAX_FILE_SIZE=5242880
UPLOAD_DIR=./uploads
CORS_ORIGIN=*
```
