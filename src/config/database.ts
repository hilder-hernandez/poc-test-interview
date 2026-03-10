import { DataSource } from 'typeorm';
import dotenv from 'dotenv';
import { User } from '../entities/User';
import { Task } from '../entities/Task';
import { RefreshToken } from '../entities/RefreshToken';
import { Attachment } from '../entities/Attachment';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'taskmanager',
  // BUG: synchronize is set to true even in production - dangerous!
  synchronize: true, // CRITICAL BUG: Should NEVER be true in production
  logging: true, // BUG: Logging enabled in production - performance issue
  entities: [User, Task, RefreshToken, Attachment],
  migrations: ['src/migrations/**/*.ts'],
  subscribers: [],
});
