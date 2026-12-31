import { Hono } from 'hono';
import { buildHistoryDay, buildHistoryDays, searchHistory } from '../lib/history';
import type { TreeResolver } from './trees';

export function createHistoryApi(tree: TreeResolver) {
  const api = new Hono();

  api.get('/api/history', c => {
    const days = buildHistoryDays(tree(c).db);
    const limit = Number(c.req.query('limit'));
    return c.json({ total: days.length, days: limit > 0 ? days.slice(0, limit) : days });
  });

  // Before the day route, or "search" would be read as a date.
  api.get('/api/history/search', c => c.json(searchHistory(tree(c).db, c.req.query('q') ?? '')));

  api.get('/api/history/:date', c => {
    const date = c.req.param('date');
    if (!/^\d{4}-\d\d-\d\d$/.test(date) || Number.isNaN(Date.parse(`${date}T00:00:00`))) {
      return c.json({ error: 'That is not a date' }, 400);
    }
    return c.json({ people: buildHistoryDay(tree(c).db, date) });
  });

  return api;
}
