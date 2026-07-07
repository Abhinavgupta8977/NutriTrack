import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/lib/prisma';

const API_URL = 'http://localhost:5000';

describe('Diary endpoints', () => {
  let accessToken: string;
  let foodId: string;
  let entryId: string;

  beforeAll(async () => {
    // Register and login
    const registerRes = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test-diary@example.com',
        password: 'TestPassword123',
        name: 'Test Diary User',
      }),
    });

    const userData = await registerRes.json();
    accessToken = userData.accessToken;

    // Search for a food to log
    const foodRes = await fetch(`${API_URL}/api/foods/search?query=apple`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const foods = await foodRes.json();
    foodId = foods[0].id;
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: 'test-diary@example.com' },
    });
  });

  it('should create a diary entry', async () => {
    const response = await fetch(`${API_URL}/api/diary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        foodId,
        date: new Date().toISOString(),
        mealType: 'lunch',
        quantityG: 150,
      }),
    });

    expect(response.status).toBe(201);
    const data = await response.json();
    entryId = data.id;
    expect(data.quantityG).toBe(150);
    expect(data.mealType).toBe('lunch');
  });

  it('should get diary entries for a date', async () => {
    const dateParam = new Date().toISOString().split('T')[0];
    const response = await fetch(
      `${API_URL}/api/diary?date=${dateParam}T00:00:00Z`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    // the entry logged above (at any time of day) must fall inside the day range
    expect(data.some((e: any) => e.id === entryId)).toBe(true);
  });

  it('should update a diary entry', async () => {
    const response = await fetch(`${API_URL}/api/diary/${entryId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ quantityG: 200 }),
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.quantityG).toBe(200);
  });

  it('should delete a diary entry', async () => {
    const response = await fetch(`${API_URL}/api/diary/${entryId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.message).toBe('Entry deleted');
  });
});