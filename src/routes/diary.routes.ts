import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware';
import {
  getDiaryEntries,
  createDiaryEntry,
  updateDiaryEntry,
  deleteDiaryEntry,
} from '../controller/diary.controller';

const router = Router();

// Every diary route requires a valid token
router.use(authMiddleware);

router.get('/', getDiaryEntries);
router.post('/', createDiaryEntry);
router.patch('/:id', updateDiaryEntry);
router.delete('/:id', deleteDiaryEntry);

export default router;