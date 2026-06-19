import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { getGoals, setGoals } from '../controller/goals.controller';

const router = Router();

router.use(authMiddleware);

router.get('/', getGoals);
router.put('/', setGoals);

export default router;