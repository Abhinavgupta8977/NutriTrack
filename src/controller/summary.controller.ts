import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { utcDayRange } from '../lib/dates';

export const getDailySummary = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const dateStr = req.query.date as string;

    if (!dateStr) {
      return res.status(400).json({ error: 'Date query parameter required' });
    }

    const range = utcDayRange(dateStr);
    if (!range) {
      return res.status(400).json({ error: 'Invalid date' });
    }
    const { start: startOfDay, end: endOfDay } = range;

    // Get all entries for the day
    const entries = await prisma.diaryEntry.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lt: endOfDay,
        },
      },
      include: { food: true },
    });

    // Calculate totals
    let totalCalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    entries.forEach((entry) => {
      const multiplier = entry.quantityG / entry.food.servingSizeG;
      totalCalories += entry.food.calories * multiplier;
      totalProtein += entry.food.proteinG * multiplier;
      totalCarbs += entry.food.carbsG * multiplier;
      totalFat += entry.food.fatG * multiplier;
    });

    // Get user's goals
    const goals = await prisma.goals.findUnique({
      where: { userId },
    });

    res.json({
      date: dateStr,
      totals: {
        calories: Math.round(totalCalories),
        proteinG: Math.round(totalProtein * 10) / 10,
        carbsG: Math.round(totalCarbs * 10) / 10,
        fatG: Math.round(totalFat * 10) / 10,
      },
      goals: goals || null,
      remaining: goals
        ? {
            calories: goals.calorieTarget - Math.round(totalCalories),
            proteinG: goals.proteinTargetG - Math.round(totalProtein * 10) / 10,
            carbsG: goals.carbTargetG - Math.round(totalCarbs * 10) / 10,
            fatG: goals.fatTargetG - Math.round(totalFat * 10) / 10,
          }
        : null,
      entries,
    });
  } catch (error: any) {
    console.error('Summary error:', error?.message);
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
};