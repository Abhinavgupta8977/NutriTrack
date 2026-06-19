import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { z } from 'zod';

const USDA_API_KEY = process.env.USDA_API_KEY;
const USDA_BASE_URL = 'https://api.nal.usda.gov/fdc/v1/foods/search';

const searchSchema = z.object({
  query: z.string().min(1),
});

export const searchFoods = async (req: Request, res: Response) => {
  try {
    const { query } = searchSchema.parse(req.query);

    // Check cache first
    const cachedFoods = await prisma.food.findMany({
      where: {
        name: {
          contains: query,
          mode: 'insensitive',
        },
        source: 'usda',
      },
      take: 10,
    });

    if (cachedFoods.length > 0) {
      return res.json(cachedFoods);
    }

 // If not in cache, call USDA API
    const url = `${USDA_BASE_URL}?query=${encodeURIComponent(query)}&pageSize=10&api_key=${USDA_API_KEY}`;
    console.log('Calling USDA:', url);

    const usdaResponse = await fetch(url);
    console.log('USDA response:', usdaResponse.status);
    if (!usdaResponse.ok) {
      return res.status(500).json({ error: 'USDA API error' });
    }

    const data = await usdaResponse.json() as any;
    const foods = data.foods || [];

    // Cache the results
    const cachedResults = await Promise.all(
      foods.map(async (food: any) => {
        const nutrients = food.foodNutrients || [];
        const getCalories = (nutrient: any) => nutrient.value || 0;
        const getProtein = (nutrient: any) => nutrient.value || 0;
        const getCarbs = (nutrient: any) => nutrient.value || 0;
        const getFats = (nutrient: any) => nutrient.value || 0;

        return prisma.food.create({
          data: {
            source: 'usda',
            externalId: food.fdcId.toString(),
            name: food.description,
            servingSizeG: food.servingSize || 100,
            calories: nutrients.find((n: any) => n.nutrientName === 'Energy')?.value || 0,
            proteinG: nutrients.find((n: any) => n.nutrientName === 'Protein')?.value || 0,
            carbsG: nutrients.find((n: any) => n.nutrientName === 'Carbohydrate, by difference')?.value || 0,
            fatG: nutrients.find((n: any) => n.nutrientName === 'Total lipid (fat)')?.value || 0,
          },
        });
      })
    );

    res.json(cachedResults);
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
};