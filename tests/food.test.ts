import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { prisma } from '../src/lib/prisma';

const API_URL = 'http://localhost:5000';

describe('Food endpoints', () => {
  let accessToken: string;

  beforeAll(async () => {
    // Register and login
    const registerRes = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'test-food@example.com',
        password: 'TestPassword123',
        name: 'Test Food User',
      }),
    });

    const userData = await registerRes.json();
    accessToken = userData.accessToken;
  });

  it('should search for foods', async () => {
    const response = await fetch(`${API_URL}/api/foods/search?query=chicken`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('id');
    expect(data[0]).toHaveProperty('name');
    expect(data[0]).toHaveProperty('calories');
  });

  it('should return 401 without auth token', async () => {
    const response = await fetch(`${API_URL}/api/foods/search?query=apple`);

    expect(response.status).toBe(401);
  });

  afterAll(async () => {
    await prisma.user.deleteMany({
      where: { email: 'test-food@example.com' },
    });
  });
});