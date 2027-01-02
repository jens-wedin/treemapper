import fs from 'node:fs';
import path from 'node:path';
import { Hono, type MiddlewareHandler } from 'hono';
import { serveStatic } from '@hono/node-server/serve-static';

/**
 * The built app, served beside the API. During development Vite does this; on a
 * server there is only one program, and it has to answer for both.
 *
 * Every address that is not a file is a page inside the app (`/wedin/people`),
 * so it gets the start page. Two exceptions: an unknown API route, and a built
 * file that a newer version has replaced. Answering those with HTML would hide
 * the error.
 */
export function createSite(dir: string) {
  const root = path.resolve(dir);
  const site = new Hono();
  site.all('/api/*', c => c.json({ error: 'Not found' }, 404));
  // Set afterwards, on the finished answer: serveStatic builds it before it calls `onFound`.
  const keep = (value: string): MiddlewareHandler => async (c, next) => {
    await next();
    if (c.res.ok) c.header('Cache-Control', value);
  };
  // Vite puts a hash of the content in these names, so they never change.
  site.use('/assets/*', keep('public, max-age=31536000, immutable'), serveStatic({ root }));
  site.get('/assets/*', c => c.text('Not found', 404));
  site.use('*', keep('no-cache'), serveStatic({ root }));
  site.get('*', c => c.html(fs.readFileSync(path.join(root, 'index.html'), 'utf8')));
  return site;
}
