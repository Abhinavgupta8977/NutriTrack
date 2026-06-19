import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const goalsSchema = z.object({
  calorieTarget: z.number().positive(),
  proteinTargetG: z.number().positive(),
  carbTargetG: z.number().positive(),
  fatTargetG: z.number().positive(),
});

export const getGoals = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;

    const goals = await prisma.goals.findUnique({
      where: { userId },
    });

    if (!goals) {
      return res.status(404).json({ error: 'Goals not found' });
    }

    res.json(goals);
  } catch (error: any) {
    console.error('Get goals error:', error?.message);
    res.status(500).json({ error: 'Failed to fetch goals' });
  }
};

export const setGoals = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { calorieTarget, proteinTargetG, carbTargetG, fatTargetG } = goalsSchema.parse(req.body);

    const goals = await prisma.goals.upsert({
      where: { userId },
      update: { calorieTarget, proteinTargetG, carbTargetG, fatTargetG },
      create: { userId, calorieTarget, proteinTargetG, carbTargetG, fatTargetG },
    });

    res.json(goals);
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      console.error('Validation error:', error.issues);
      return res.status(400).json({ error: 'Invalid input', details: error.issues });
    }
    console.error('Set goals error:', error?.message);
    res.status(500).json({ error: 'Failed to set goals' });
  }
};