import { Response, NextFunction } from 'express';
import { AttachmentService } from '../services/attachment.service';
import { AuthRequest } from '../types';

export class AttachmentController {
  private attachmentService: AttachmentService;

  constructor() {
    this.attachmentService = new AttachmentService();
  }

  uploadAttachment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = req.params.id as string;
      const userId = req.user!.id;

      if (!req.file) {
        res.status(400).json({ error: 'No file uploaded' });
        return;
      }

      const attachment = await this.attachmentService.uploadAttachment(
        taskId,
        userId,
        req.file
      );

      res.status(201).json(attachment);
    } catch (error) {
      next(error);
    }
  };

  getAttachments = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const taskId = req.params.id as string;
      const userId = req.user!.id;

      const attachments = await this.attachmentService.getAttachments(taskId, userId);

      res.status(200).json(attachments);
    } catch (error) {
      next(error);
    }
  };

  deleteAttachment = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const attachmentId = req.params.attachmentId as string;
      const userId = req.user!.id;

      await this.attachmentService.deleteAttachment(attachmentId, userId);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  };
}
