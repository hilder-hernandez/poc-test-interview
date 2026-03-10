import { Router } from 'express';
import { AttachmentController } from '../controllers/attachment.controller';
import { authenticate } from '../middlewares/auth.middleware';
import { upload } from '../config/multer';
import { uuidParamValidation } from '../middlewares/validation.middleware';

const router = Router();
const attachmentController = new AttachmentController();

router.use(authenticate);

router.post(
  '/:id/attachments',
  uuidParamValidation,
  upload.single('file'),
  attachmentController.uploadAttachment
);

router.get(
  '/:id/attachments',
  uuidParamValidation,
  attachmentController.getAttachments
);

router.delete(
  '/attachments/:attachmentId',
  attachmentController.deleteAttachment
);

export default router;
