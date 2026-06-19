import { Router } from 'express';
import { register, login } from '../controller/auth.controllers';
import { authMiddleware } from '../middleware/auth.middleware';

const router = Router();

router.post('/register', register);
router.post('/login', login);

export default router;