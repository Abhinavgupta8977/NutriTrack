import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import { searchFoods } from '../controller/food.controller';

const router = Router();

router.use(authMiddleware);

router.get('/search', searchFoods);

export default router;