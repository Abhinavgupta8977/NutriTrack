import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';
import { utcDayRange } from '../lib/dates';

const createEntrySchema = z.object({
  foodId: z.string(),
  date: z.string().datetime(),
  mealType: z.enum(['breakfast', 'lunch', 'dinner', 'snack']),
  quantityG: z.number().positive(),
});

export const getDiaryEntries = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const date = (Array.isArray(req.query.date) ? req.query.date[0] : req.query.date) as string;

    if (!date) {
      return res.status(400).json({ error: 'Date query parameter required' });
    }

    // match the whole day, the way the summary controller does
    const range = utcDayRange(date);
    if (!range) {
      return res.status(400).json({ error: 'Invalid date' });
    }

    const entries = await prisma.diaryEntry.findMany({
      where: {
        userId,
        date: { gte: range.start, lt: range.end },
      },
      include: {
        food: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch entries' });
  }
};

export const createDiaryEntry = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).userId;
    const { foodId, date, mealType, quantityG } = createEntrySchema.parse(req.body);

    const entry = await prisma.diaryEntry.create({
      data: {
        userId,
        foodId,
        date: new Date(date),
        mealType,
        quantityG,
      },
      include: {
        food: true,
      },
    });

    res.status(201).json(entry);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Invalid input', details: error.issues });
    }
    res.status(500).json({ error: 'Failed to create entry' });
  }
};

export const updateDiaryEntry = async (req: Request, res: Response) => {
  try {
    let { id } = req.params as { id: string | string[] };
    id = Array.isArray(id) ? id[0] : id;
    const { quantityG } = req.body;

    const entry = await prisma.diaryEntry.update({
      where: { id },
      data: { quantityG },
      include: { food: true },
    });

    res.json(entry);
  } catch (error: any) {
    console.error('UPDATE ERROR >>>', error?.code, error?.message);
    res.status(500).json({ error: 'Failed to update entry', details: error?.message });
  }
};

export const deleteDiaryEntry = async (req: Request, res: Response) => {
  try {
    let { id } = req.params as { id: string | string[] };
    id = Array.isArray(id) ? id[0] : id;

    await prisma.diaryEntry.delete({
      where: { id },
    });

    res.json({ message: 'Entry deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete entry' });
  }
};