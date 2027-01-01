import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { ListTree, TreeDeciduous } from 'lucide-react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import type { TreeData } from '../../lib/tree';
import type { BirthplaceData } from '../../lib/birthplaces';
import { t, displayName, lifespan, yearLimit } from '../lib/i18n';
import { ApiError, fetchJson } from '../lib/api';
import { useTreeUrl } from '../lib/treeUrl';
import { DEFAULT_TREE, useActiveTree, useTrees, useTreesLoaded } from '../lib/activeTree';
import { useIssueMarkPreference, useLineTreePreference } from '../lib/chartPreferences';
import { clearIssueMarks, useIssueMarks } from '../lib/issueMarks';
import { countAncestors, flattenAncestors } from '../lib/ahnentafel';
import { layoutPedigree } from '../lib/pedigreeLayout';
import { layoutFan } from '../lib/fanLayout';
import { usePrefersReducedMotion } from '../lib/useReducedMotion';
import { useLingering } from '../lib/useLingering';
import AddRelativeDialog from '../components/edit/AddRelativeDialog';
import AncestorMorph from '../components/AncestorMorph';
import ChartSwitcher from '../components/ChartSwitcher';
import TreeSettings from '../components/TreeSettings';
import { Button } from '../components/ui/button';
import ViewTabs from '../components/ViewTabs';
import TreeChart from '../components/TreeChart';
import TreeList from '../components/TreeList';
import TreePersonPanel from '../components/TreePersonPanel';
import PedigreeChart from '../components/PedigreeChart';
import FanChart from '../components/FanChart';
import LineChart from '../components/LineChart';
import BirthplaceMap from '../components/BirthplaceMap';

// three.js is heavy, and most visits never open this.
const LineTree = lazy(() => import('../components/LineTree'));

// Tree owner — the natural default root for /tree without an id.
const DEFAULT_FOCUS = 'I500001';
/** Where the default tree's direct line starts when no story says who it is about: Jens. */
const LINE_FOCUS = 'I500003';
// Five generations is as much as stays readable at once; beyond that the
// pedigree's expander buttons continue a single line instead.
const DEPTHS = [1, 2, 3, 4, 5];
const UP_DEPTHS = [1, 2, 3, 4, 5];
const VIEWS = ['family', 'pedigree', 'fan', 'line', 'map', 'list'] as const;
type View = (typeof VIEWS)[number];
/** What the tabs point at: one panel, whichever view is showing. */
const PANEL_ID = 'tree-vy';
/** Keep in step with .panel-leaving in index.css. */
const PANEL_OUT_MS = 320;

/** Reads a generation count from the URL, held to the options we offer. */
function clamp(raw: string | null, allowed: readonly number[]): number {
  const value = Number(raw ?? 3) || 3;
  return Math.min(allowed[allowed.length - 1]!, Math.max(allowed[0]!, value));
}

export default function TreePage() {
  const link = useTreeUrl();
  const { id: routeId } = useParams<{ id: string }>();
  const [params, setParams] = useSearchParams();
  // The API accepts deeper requests than the page offers; these clamps are
  // what the dropdowns promise.
  const up = clamp(params.get('up'), UP_DEPTHS);
  const down = clamp(params.get('down'), DEPTHS);
  const depthQuery = `?up=${up}&down=${down}`;

  const viewParam = params.get('view') as View | null;
  const view: View = VIEWS.includes(viewParam as View) ? (viewParam as View) : 'family';
  const activeTree = useActiveTree();
  const tree = useTrees().find(one => one.id === activeTree || (one.isDefault && activeTree === DEFAULT_TREE));
  const treesLoaded = useTreesLoaded();
  const startsWithAbout = !routeId && (view === 'line' || view === 'map');
  /** Who the tree is about is not known until the list of trees is here. */
  const waiting = startsWithAbout && !treesLoaded;
  const id = routeId ?? (startsWithAbout ? tree?.about ?? (tree?.isDefault ? LINE_FOCUS : DEFAULT_FOCUS) : DEFAULT_FOCUS);
  // The direct line has no generation setting: it runs until the records do.
  const query = view === 'line' ? '?up=all&down=0' : `?up=${up}&down=${down}`;

  const [data, setData] = useState<TreeData | null>(null);
  /** Whether `data` holds every ancestor. The other views must not draw that. */
  const [isWholeLine, setIsWholeLine] = useState(false);
  const [state, setState] = useState<'loading' | 'ok' | 'error' | 'empty' | 'missing'>('loading');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const navigate = useNavigate();

  // The charts own the "Visa konsekvenser" checkbox; the panel reads the same
  // register, so a person's problems appear beside their details as well.
  const [lineAsTree, setLineAsTree] = useLineTreePreference();
  const [showIssues] = useIssueMarkPreference();
  const issueMarks = useIssueMarks(showIssues);

  // The list view has no chart to sit beside, so it has no panel either.
  const panel = useLingering(view === 'list' || view === 'map' ? null : selectedId, PANEL_OUT_MS);

  /**
   * The pedigree and fan charts draw the same people under the same
   * Ahnentafel numbers, so switching between those two can be a morph rather
   * than a fade. Every other pair has cards with nowhere to travel to.
   */
  const reduced = usePrefersReducedMotion();
  const [morph, setMorph] = useState<'toFan' | 'toPedigree' | null>(null);
  /** Whose card's plus was pressed; the dialog lives outside the SVG. */
  const [relativeFor, setRelativeFor] = useState<string | null>(null);
  /** Bumped after an edit, to fetch the chart again. */
  const [reloadKey, setReloadKey] = useState(0);

  /**
   * Decided as the view is chosen, not afterwards in an effect. An effect runs
   * a render too late: the charts would already have started their 240 ms
   * cross-fade and the fan would be fully drawn while the markers were
   * still travelling. Batched with the URL change, both land together.
   */
  function chooseView(next: View) {
    if (!reduced && view !== next) {
      if (view === 'pedigree' && next === 'fan') setMorph('toFan');
      else if (view === 'fan' && next === 'pedigree') setMorph('toPedigree');
    }
    setParam('view', next);
  }

  // Built only while a morph runs. layoutPedigree is called without the
  // branches opened by hand: those live in PedigreeChart's own state and are
  // already lost when it remounts, so the base slots are exactly what is on
  // screen at both ends.
  const morphLayouts = useMemo(() => {
    if (!morph || !data) return null;
    const slots = flattenAncestors(data.ancestors, up);
    return { pedigree: layoutPedigree(slots), fan: layoutFan(slots, up) };
  }, [morph, data, up]);

  const lineCount = useMemo(
    () => (view === 'line' && isWholeLine && data
      ? countAncestors(flattenAncestors(data.ancestors, Infinity)) : null),
    [view, isWholeLine, data],
  );

  /** Re-roots the chart on someone, keeping the current view and depths. */
  function focusOn(personId: string) {
    setSelectedId(null);
    navigate(link(`/tree/${personId}${depthQuery}&view=${view}`));
  }

  // The previous chart stays on screen while the next one loads: blanking it
  // made every change of person or depth flash. `stale` guards against an
  // earlier request landing after a later one.
  useEffect(() => {
    if (waiting) return;
    let stale = false;
    setState('loading');
    fetchJson<TreeData>(`/api/tree/${id}${query}`)
      .then(d => {
        if (stale) return;
        setData(d);
        setIsWholeLine(view === 'line');
        setState('ok');
        document.title = `${t('tree.title')}: ${displayName(d.focus)} – ${t('appTitle')}`;
      })
      .catch(async err => {
        if (stale) return;
        // "That person is not here" is not a broken API. It is the ordinary
        // state of a tree that was just created, and of any imported tree
        // whose xrefs simply do not include the id we defaulted to — so ask
        // the tree who it does have, and go there instead.
        if (!(err instanceof ApiError) || err.status !== 404) { setState('error'); return; }
        try {
          const found = await fetchJson<{ items: { id: string }[] }>('/api/persons?limit=1');
          const first = found.items[0]?.id;
          if (stale) return;
          if (!first) setState('empty');
          else if (!routeId) navigate(link(`/tree/${first}${depthQuery}&view=${view}`), { replace: true });
          else setState('missing');
        } catch {
          if (!stale) setState('error');
        }
      });
    return () => { stale = true; };
  }, [id, query, routeId, depthQuery, view, navigate, reloadKey, waiting]);

  // Only the map asks for these. What was shown stays until the next answer.
  const onlyLine = params.get('only') === 'line';
  const [births, setBirths] = useState<BirthplaceData | null>(null);
  const [birthsFailed, setBirthsFailed] = useState(false);
  const birthsQuery = view === 'map' && !waiting ? `/api/birthplaces?person=${encodeURIComponent(id)}${onlyLine ? '&only=line' : ''}` : null;
  useEffect(() => {
    if (!birthsQuery) return;
    let stale = false;
    setBirthsFailed(false);
    fetchJson<BirthplaceData>(birthsQuery)
      .then(d => { if (!stale) setBirths(d); })
      .catch(() => { if (!stale) { setBirths(null); setBirthsFailed(true); } });
    return () => { stale = true; };
  }, [birthsQuery]);

  // Functional form: changing view and depth in quick succession must not have
  // the second change read a snapshot taken before the first.
  function setParam(key: string, value: string | null) {
    setParams(prev => {
      const next = new URLSearchParams(prev);
      if (value === null) next.delete(key); else next.set(key, value);
      return next;
    });
  }
  const setDepth = (key: 'up' | 'down', value: string) => setParam(key, value);

  const ready = data !== null && isWholeLine === (view === 'line');

  if (state === 'error') return <p role="alert">{t('common.error')}</p>;
  if (state === 'empty' || state === 'missing') {
    return (
      <section>
        <h1 className="text-2xl font-bold">{t('tree.title')}</h1>
        <p className="mt-3 text-muted-foreground">
          {t(state === 'empty' ? 'tree.emptyTree' : 'tree.personGone')}
        </p>
        <Link to={link('/people')} className="mt-3 inline-block text-primary underline-offset-2 hover:underline">
          {t('tree.toPersons')}
        </Link>
      </section>
    );
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-busy={state === 'loading' || undefined}>
      {/* The menu already says "Tree" and marks it, so on screen the row goes
          to the chart instead. */}
      <h1 className="sr-only">{t('tree.title')}</h1>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <ViewTabs views={VIEWS} value={view} panelId={PANEL_ID} onChange={chooseView} />
        {data && view !== 'map' && (
          // The name itself is the link. A separate "open person page" beside it
          // said the same thing twice and put the useful target second.
          <p className="min-w-0 text-sm text-muted-foreground">
            <Link to={link(`/person/${data.focus.id}`)} className="font-medium text-foreground underline underline-offset-2 hover:no-underline">
              {displayName(data.focus)}
            </Link>
            {' '}
            {lifespan(data.focus.birthYear, data.focus.deathYear, yearLimit(data.focus.deathYearDate))}
            {lineCount && (
              <>
                {' · '}
                <span id="line-summary">
                  {t('tree.lineSummary')
                    .replace('{people}', String(lineCount.people))
                    .replace('{generations}', String(lineCount.generations))}
                </span>
              </>
            )}
          </p>
        )}
        {view !== 'map' && <div className="ml-auto flex items-center gap-2">
          {view === 'line' && (
            <div role="group" aria-label={t('tree.lineShape')} className="flex rounded-md border p-0.5">
              {([['tree.lineChart', ListTree, false], ['tree.lineTree', TreeDeciduous, true]] as const).map(([label, Icon, value]) => (
                <Button
                  key={label} size="sm" variant={lineAsTree === value ? 'secondary' : 'ghost'} className="h-7"
                  aria-pressed={lineAsTree === value} onClick={() => setLineAsTree(value)}
                >
                  <Icon aria-hidden="true" />{t(label)}
                </Button>
              ))}
            </div>
          )}
          <TreeSettings
            up={up}
            down={down}
            upOptions={UP_DEPTHS}
            downOptions={DEPTHS}
            showDown={view === 'family' || view === 'list'}
            wholeLine={view === 'line'}
            onUp={value => setDepth('up', value)}
            onDown={value => setDepth('down', value)}
          />
        </div>}
      </div>

      {/* only the very first load has nothing to show; a reload keeps the chart */}
      {state === 'loading' && !ready && <p className="mt-4 text-muted-foreground">{t('common.loading')}</p>}
      {data && ready && (
        <div
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={`tab-${view}`}
          // The gap below the tabs lives here, on the row, so the chart and the
          // person panel share one top edge.
          className="mt-3 flex min-h-0 flex-1 gap-3"
        >
          {/* One switcher across all the views, so every combination fades —
              including to and from the list, which is HTML rather than SVG. */}
          <ChartSwitcher
            viewKey={view === 'line' && lineAsTree ? 'lineTree' : view}
            morphing={morph !== null}
            overlay={morphLayouts && morph
              ? size => (
                <AncestorMorph
                  pedigree={morphLayouts.pedigree}
                  fan={morphLayouts.fan}
                  direction={morph}
                  size={size}
                  onDone={() => setMorph(null)}
                />
              )
              : undefined}
          >
            {view === 'list' ? (
              <TreeList ancestors={data.ancestors} descendants={data.descendants} depthQuery={depthQuery} />
            ) : view === 'family' ? (
              <TreeChart data={data} onSelect={setSelectedId} selectedId={selectedId} onAddRelative={setRelativeFor} />
            ) : view === 'pedigree' ? (
              <PedigreeChart data={data} generations={up} onSelect={setSelectedId} selectedId={selectedId} onAddRelative={setRelativeFor} />
            ) : view === 'map' ? (
              births
                ? (
                  <BirthplaceMap
                    data={births}
                    lineName={displayName(data.focus)}
                    onlyLine={onlyLine}
                    onOnlyLine={next => setParam('only', next ? 'line' : null)}
                  />
                )
                : <p role={birthsFailed ? 'alert' : undefined} className="text-muted-foreground">{t(birthsFailed ? 'common.error' : 'common.loading')}</p>
            ) : view === 'line' && lineAsTree ? (
              <Suspense fallback={<p className="text-muted-foreground">{t('common.loading')}</p>}>
                <LineTree
                  data={data} onSelect={setSelectedId} selectedId={selectedId}
                  otherwise={<LineChart data={data} onSelect={setSelectedId} selectedId={selectedId} />}
                />
              </Suspense>
            ) : view === 'line' ? (
              <LineChart data={data} onSelect={setSelectedId} selectedId={selectedId} />
            ) : (
              <FanChart data={data} generations={up} onSelect={setSelectedId} selectedId={selectedId} />
            )}
          </ChartSwitcher>
          {/* Outside the charts: an SVG cannot host a dialog, and the new
              relative must survive the chart being redrawn around it. */}
          <AddRelativeDialog
            personId={relativeFor}
            onClose={() => setRelativeFor(null)}
            onSaved={() => { clearIssueMarks(); setReloadKey(k => k + 1); }}
          />

          {/* Held for the length of its exit, so closing slides away instead
              of blinking out — the panel still needs the person it was
              showing while it leaves. */}
          {panel.value && (
            <TreePersonPanel
              key={panel.value}
              personId={panel.value}
              issue={issueMarks[panel.value]}
              onClose={() => setSelectedId(null)}
              onSelect={setSelectedId}
              onFocusTree={focusOn}
              className={panel.leaving ? 'panel-leaving' : 'panel-entering'}
            />
          )}
        </div>
      )}
    </section>
  );
}
