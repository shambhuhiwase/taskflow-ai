import { Router } from 'express';
import * as c from '../controllers/taskController.js';
import protect from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTaskSchema, updateTaskSchema } from '../validators/schemas.js';

const router = Router();
router.use(protect); // all task routes are private

router.get('/stats', c.getStats); // must be before '/:id'
router.route('/').get(c.listTasks).post(validate(createTaskSchema), c.createTask);
router
  .route('/:id')
  .get(c.getTask)
  .put(validate(updateTaskSchema), c.updateTask)
  .patch(validate(updateTaskSchema), c.updateTask)
  .delete(c.deleteTask);
export default router;
