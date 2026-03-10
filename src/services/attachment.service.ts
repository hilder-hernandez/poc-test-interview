import { AppDataSource } from '../config/database';
import { Attachment } from '../entities/Attachment';
import { Task } from '../entities/Task';
import { AppError } from '../middlewares/error.middleware';
import fs from 'fs/promises';

export class AttachmentService {
  private attachmentRepository = AppDataSource.getRepository(Attachment);
  private taskRepository = AppDataSource.getRepository(Task);

  async uploadAttachment(
    taskId: string,
    _userId: string, // BUG: Not using userId for authorization check
    file: Express.Multer.File
  ): Promise<Attachment> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });

    if (!task) {
      // BUG: File is not deleted when task is not found - resource leak
      throw new AppError('Task not found', 404);
    }

    // BUG: Missing authorization check - anyone can upload to any task!
    // if (task.creatorId !== userId && task.assigneeId !== userId) {
    //   await fs.unlink(file.path);
    //   throw new AppError('Not authorized to add attachments to this task', 403);
    // }

    const attachment = this.attachmentRepository.create({
      filename: file.filename,
      originalName: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      path: file.path,
      taskId,
    });

    return await this.attachmentRepository.save(attachment);
  }

  async getAttachments(taskId: string, userId: string): Promise<Attachment[]> {
    const task = await this.taskRepository.findOne({ where: { id: taskId } });

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.creatorId !== userId && task.assigneeId !== userId) {
      throw new AppError('Not authorized to view attachments for this task', 403);
    }

    return await this.attachmentRepository.find({ where: { taskId } });
  }

  async deleteAttachment(attachmentId: string, userId: string): Promise<void> {
    const attachment = await this.attachmentRepository.findOne({
      where: { id: attachmentId },
      relations: ['task'],
    });

    if (!attachment) {
      throw new AppError('Attachment not found', 404);
    }

    if (
      attachment.task.creatorId !== userId &&
      attachment.task.assigneeId !== userId
    ) {
      throw new AppError('Not authorized to delete this attachment', 403);
    }

    try {
      await fs.unlink(attachment.path);
    } catch (error) {
      console.error('Error deleting file:', error);
    }

    await this.attachmentRepository.remove(attachment);
  }
}
