import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';
import { authenticate } from '../middlewares/auth.middleware';
import {
  taskCreateValidation,
  taskUpdateValidation,
  taskQueryValidation,
  uuidParamValidation,
} from '../middlewares/validation.middleware';

const router = Router();
const taskController = new TaskController();

router.use(authenticate);

router.post('/', taskCreateValidation, taskController.createTask);
router.get('/', taskQueryValidation, taskController.getTasks);
router.get('/:id', uuidParamValidation, taskController.getTaskById);
router.patch('/:id', [...uuidParamValidation, ...taskUpdateValidation], taskController.updateTask);
router.delete('/:id', uuidParamValidation, taskController.deleteTask);

export default router;
