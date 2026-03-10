import { Response, NextFunction } from 'express';
import { TaskService } from '../services/task.service';
import { AuthRequest, TaskFilterQuery } from '../types';
import { validationResult } from 'express-validator';
import { TaskStatus, TaskPriority } from '../entities/Task';

export class TaskController {
  private taskService: TaskService;

  constructor() {
    this.taskService = new TaskService();
  }

  createTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const { title, description, status, priority, assigneeId, dueDate } = req.body;
      const userId = req.user!.id;

      const task = await this.taskService.createTask(
        title,
        description,
        userId,
        status as TaskStatus,
        priority as TaskPriority,
        assigneeId,
        dueDate ? new Date(dueDate) : null
      );

      res.status(201).json(task);
    } catch (error) {
      next(error);
    }
  };

  getTasks = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const userId = req.user!.id;
      const filters: TaskFilterQuery = req.query;

      const result = await this.taskService.getTasks(userId, filters);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getTaskById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const id = req.params.id as string;
      const userId = req.user!.id;

      const task = await this.taskService.getTaskById(id, userId);

      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  updateTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        res.status(400).json({ errors: errors.array() });
        return;
      }

      const id = req.params.id as string;
      const userId = req.user!.id;
      const updates = req.body;

      if (updates.dueDate) {
        updates.dueDate = new Date(updates.dueDate);
      }

      const task = await this.taskService.updateTask(id, userId, updates);

      res.status(200).json(task);
    } catch (error) {
      next(error);
    }
  };

  deleteTask = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      // BUG: Validation check commented out - no input validation!
      // const errors = validationResult(req);
      // if (!errors.isEmpty()) {
      //   res.status(400).json({ errors: errors.array() });
      //   return;
      // }

      const id = req.params.id as string;
      const userId = req.user!.id;

      await this.taskService.deleteTask(id, userId);

      // BUG: Wrong status code - should be 204 but returning 200
      res.status(200).json({ message: 'Task deleted successfully' });
    } catch (error) {
      next(error);
    }
  };
}
