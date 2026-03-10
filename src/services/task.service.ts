import { AppDataSource } from '../config/database';
import { Task, TaskStatus, TaskPriority } from '../entities/Task';
import { User } from '../entities/User';
import { AppError } from '../middlewares/error.middleware';
import { TaskFilterQuery } from '../types';

export class TaskService {
  private taskRepository = AppDataSource.getRepository(Task);
  private userRepository = AppDataSource.getRepository(User);

  async createTask(
    title: string,
    description: string,
    creatorId: string,
    status?: TaskStatus,
    priority?: TaskPriority,
    assigneeId?: string | null,
    dueDate?: Date | null
  ): Promise<Task> {
    if (assigneeId) {
      const assignee = await this.userRepository.findOne({ where: { id: assigneeId } });
      if (!assignee) {
        throw new AppError('Assignee not found', 404);
      }
    }

    const task = this.taskRepository.create({
      title,
      description,
      creatorId,
      status: status || TaskStatus.PENDING,
      priority: priority || TaskPriority.MEDIUM,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
    });

    return await this.taskRepository.save(task);
  }

  async getTasks(userId: string, filters: TaskFilterQuery) {
    const page = parseInt(filters.page || '1');
    const limit = parseInt(filters.limit || '10');
    const skip = (page - 1) * limit;

    // BUG: No limit on how many records can be fetched - potential DoS
    // User could set limit=999999 and crash the server
    const queryBuilder = this.taskRepository
      .createQueryBuilder('task')
      // BUG: SQL Injection vulnerability - not using parameterized query correctly
      .where(`task.creatorId = '${userId}' OR task.assigneeId = '${userId}'`)
      .leftJoinAndSelect('task.creator', 'creator')
      .leftJoinAndSelect('task.assignee', 'assignee');

    if (filters.status) {
      queryBuilder.andWhere('task.status = :status', { status: filters.status });
    }

    if (filters.priority) {
      queryBuilder.andWhere('task.priority = :priority', { priority: filters.priority });
    }

    if (filters.assignee) {
      queryBuilder.andWhere('task.assigneeId = :assigneeId', { assigneeId: filters.assignee });
    }

    const sortBy = filters.sortBy || 'createdAt';
    const sortOrder = filters.sortOrder || 'DESC';
    queryBuilder.orderBy(`task.${sortBy}`, sortOrder);

    const [tasks, total] = await queryBuilder.skip(skip).take(limit).getManyAndCount();

    return {
      tasks,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getTaskById(taskId: string, userId: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id: taskId },
      relations: ['creator', 'assignee', 'attachments'],
    });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.creatorId !== userId && task.assigneeId !== userId) {
      throw new AppError('Not authorized to view this task', 403);
    }

    return task;
  }

  async updateTask(
    taskId: string,
    userId: string,
    updates: Partial<Task>
  ): Promise<Task> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.creatorId !== userId && task.assigneeId !== userId) {
      throw new AppError('Not authorized to update this task', 403);
    }

    if (updates.assigneeId) {
      const assignee = await this.userRepository.findOne({ where: { id: updates.assigneeId } });
      if (!assignee) {
        throw new AppError('Assignee not found', 404);
      }
    }

    Object.assign(task, updates);

    return await this.taskRepository.save(task);
  }

  async deleteTask(taskId: string, userId: string): Promise<void> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.creatorId !== userId) {
      throw new AppError('Only task creator can delete the task', 403);
    }

    // BUG: Not deleting associated attachments from filesystem before deleting task
    // This causes orphaned files that take up disk space
    await this.taskRepository.remove(task);
  }
}
