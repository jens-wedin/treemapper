import path from 'node:path';
import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { createTreesApi, treeResolver } from './trees';
import { createApi } from './stats';
import { createPersonsApi } from './persons';
import { createMediaApi } from './media';
import { createTreeApi } from './tree';
import { createMutationsApi } from './mutations';
import { createIssuesApi } from './issues';
import { createMergeApi } from './merge';
import { createSourcesApi } from './sources';
import { createExportApi } from './export';
import { createStatisticsApi } from './statistics';
import { createBirthplacesApi } from './birthplaces';
import { createJourneyApi } from './journey';
import { createCountriesApi } from './countries';
import { createHistoryApi } from './history';
import { createSite, ownPagesOnly } from './site';

// Every request names the tree it is about (`?tree=`); the resolver opens that
// database and caches the handle. Nothing here holds "the current tree".
const tree = treeResolver();
const app = new Hono();
// Only on a server: during development Vite's proxy changes the host.
if (process.env.TREEMAPPER_SITE_DIR) app.use('/api/*', ownPagesOnly());
app.route('/', createTreesApi());
app.route('/', createApi(tree));
app.route('/', createPersonsApi(tree));
app.route('/', createMediaApi(tree));
app.route('/', createTreeApi(tree));
app.route('/', createMutationsApi(tree));
app.route('/', createIssuesApi(tree));
app.route('/', createMergeApi(tree));
app.route('/', createSourcesApi(tree));
app.route('/', createExportApi(tree));
app.route('/', createStatisticsApi(tree));
app.route('/', createBirthplacesApi(tree));
app.route('/', createJourneyApi(tree));
app.route('/', createCountriesApi(tree));
app.route('/', createHistoryApi(tree));

/**
 * Which database this server is actually serving. Exists so the e2e suite can
 * assert it is talking to its own copy: a browser test that quietly reaches the
 * development API edits the real family data, and the only sign is a row you
 * did not put there.
 */
app.get('/api/health', c => c.json({ db: path.resolve(process.env.TREEMAPPER_DB ?? 'trees/wedin.db') }));

// Set on a server, where no Vite stands in front. Last, so that the API goes first.
if (process.env.TREEMAPPER_SITE_DIR) app.route('/', createSite(process.env.TREEMAPPER_SITE_DIR));

const port = Number(process.env.API_PORT ?? process.env.PORT ?? 3001);
const server = serve({ fetch: app.fetch, port });
console.log(`API listening on http://localhost:${port}`);

// A container's first process gets no default handling of SIGTERM: without this,
// every deploy and backup would wait for the program to be killed.
process.on('SIGTERM', () => {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 3000).unref();
});
