import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.routes';
import diaryRoutes from './routes/diary.routes';
import foodRoutes from './routes/food.routes';
import goalsRoutes from './routes/goals.routes';
import summaryRoutes from './routes/summary.routes';

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/diary', diaryRoutes);
app.use('/api/foods', foodRoutes);
app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.use('/api/goals', goalsRoutes);
app.use('/api/summary', summaryRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));