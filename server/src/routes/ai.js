import { Router } from 'express';
import protect from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { aiSchema } from '../validators/schemas.js';
import { suggestForTask } from '../controllers/aiController.js';

const router = Router();
router.post('/suggest', protect, validate(aiSchema), suggestForTask);
export default router;
