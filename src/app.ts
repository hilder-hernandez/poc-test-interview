import 'reflect-metadata';
import express, { Application } from 'express';
import cors from 'cors';
// import helmet from 'helmet'; // BUG: Helmet removed
import morgan from 'morgan';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.routes';
import taskRoutes from './routes/task.routes';
import attachmentRoutes from './routes/attachment.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

dotenv.config();

const app: Application = express();

// BUG: Security headers commented out - no helmet protection!
// app.use(helmet());

// BUG: CORS allows ALL origins - security vulnerability in production
app.use(cors({ origin: '*' })); // SECURITY ISSUE: Should be restricted

app.use(morgan('dev'));

// BUG: No body size limit - potential DoS attack
app.use(express.json()); // Missing limit option
app.use(express.urlencoded({ extended: true }));

app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/tasks', attachmentRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
