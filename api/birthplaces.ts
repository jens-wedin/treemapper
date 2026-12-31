import { Hono } from 'hono';
import { z } from 'zod';
import { getBirthplaces } from '../lib/birthplaces';
import { geocode, type Geocoder } from '../lib/geocode';
import type { TreeResolver } from './trees';

const querySchema = z.object({
  /** Whose relatives are told apart by branch. */
  person: z.string().min(1).optional(),
  /** Leaves out everyone but that person and their ancestors. */
  only: z.literal('line').optional(),
}).refine(q => !q.only || q.person, 'A line needs a person');

export function createBirthplacesApi(tree: TreeResolver, find: Geocoder = geocode) {
  const api = new Hono();

  api.get('/api/birthplaces', c => {
    const { db } = tree(c);
    const parsed = querySchema.safeParse(c.req.query());
    if (!parsed.success) return c.json({ error: 'Invalid parameters' }, 400);
    const data = getBirthplaces(db, find, {
      focus: parsed.data.person, onlyLine: parsed.data.only === 'line',
    });
    return data ? c.json(data) : c.json({ error: 'That person does not exist' }, 404);
  });

  return api;
}
