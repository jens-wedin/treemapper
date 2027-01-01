import { Hono } from 'hono';
import { geocode, type Geocoder } from '../lib/geocode';
import { getJourney, readStory, type Story } from '../lib/journey';
import { storyFileFor } from '../lib/trees';
import type { TreeResolver } from './trees';

export function createJourneyApi(
  tree: TreeResolver, find: Geocoder = geocode,
  story: (treeId: string) => Story | null = id => readStory(storyFileFor(id)),
) {
  const api = new Hono();

  // Without a person it is about whoever the story is about.
  api.get('/api/journey', c => {
    const { id, db } = tree(c);
    const told = story(id);
    const person = c.req.query('person') || told?.person;
    if (!person) return c.json({ error: 'This tree has no story yet, so a person is needed' }, 400);
    const data = getJourney(db, find, person);
    if (!data) return c.json({ error: 'That person does not exist' }, 404);
    return c.json({ ...data, person, chapters: told?.person === person ? told.chapters : [] });
  });

  return api;
}
