import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getDailySummary } from '../controller/summary.controller';

const router = Router();

router.use(authMiddleware);

router.get('/', getDailySummary);

export default router;