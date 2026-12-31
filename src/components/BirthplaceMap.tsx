import { useEffect, useMemo, useRef, useState } from 'react';
import type { BirthplaceData } from '../../lib/birthplaces';
import { formatNumber, t } from '../lib/i18n';
import { drawBaseMap, loadBaseMap, type BaseMap } from '../lib/baseMap';
import {
  branchFill, branchSlices, clusterPlaces, fitPlaces, nextDot, placeKey, placeLabels, project, slicePath, zoomAt, type MapDot, type MapView,
} from '../lib/mapView';
import BirthplacePanel from './BirthplacePanel';
import ChartZoom from './ChartZoom';

/** From here on the coarse coastline looks cut with scissors. */
const FINE_K = 9;
/** How close to go when a place is picked from the list. */
const PLACE_K = 90;
/** A press that moves less than this is a click, not a drag. */
const DRAG_PX = 4;

/** Where people were born: one dot per place, larger the more there are. */
export default function BirthplaceMap({ data, lineName, onlyLine, onOnlyLine }: {
  data: BirthplaceData;
  lineName: string;
  onlyLine: boolean;
  onOnlyLine: (next: boolean) => void;
}) {
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  /** Null until the map is moved: it then follows the size of the window. */
  const [moved, setMoved] = useState<MapView | null>(null);
  const [selected, setSelected] = useState<ReadonlySet<string> | null>(null);
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [baseMaps, setBaseMaps] = useState<{ coarse?: BaseMap; fine?: BaseMap }>({});
  const [themeTick, setThemeTick] = useState(0);
  const drag = useRef<{ x: number; y: number; from: MapView; moving: boolean } | null>(null);

  const home = useMemo(() => fitPlaces(data.places, size), [data.places, size]);
  const view = moved ?? home;
  const viewRef = useRef(view);
  viewRef.current = view;

  const dots = useMemo(() => clusterPlaces(data.places, view.k), [data.places, view.k]);
  const labels = useMemo(() => placeLabels(dots, view.k), [dots, view.k]);
  const slices = useMemo(() => new Map(dots.map(d => [d.key, branchSlices(d.places.flatMap(p => p.people))])), [dots]);
  const isSelected = (d: MapDot) => selected !== null && d.places.some(p => selected.has(placeKey(p)));
  const active = dots.find(d => d.key === activeKey) ?? dots[0];

  useEffect(() => {
    const box = boxRef.current!;
    const observer = new ResizeObserver(() => setSize({ w: box.clientWidth, h: box.clientHeight }));
    observer.observe(box);
    // React's own wheel listener is passive and could not keep the page still.
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = box.getBoundingClientRect();
      setMoved(zoomAt(viewRef.current, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.002)), e.clientX - r.left, e.clientY - r.top));
    };
    box.addEventListener('wheel', onWheel, { passive: false });
    // The canvas reads its colours when it draws, so a new theme needs a redraw.
    const theme = new MutationObserver(() => setThemeTick(n => n + 1));
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => { observer.disconnect(); theme.disconnect(); box.removeEventListener('wheel', onWheel); };
  }, []);

  const wantsFine = view.k >= FINE_K && size.w > 0;
  useEffect(() => {
    let stale = false;
    const detail = wantsFine ? 'fine' : 'coarse';
    // Without its outlines the map is still dots and a list, so a failure is not fatal.
    loadBaseMap(detail).then(map => { if (!stale) setBaseMaps(m => ({ ...m, [detail]: map })); }, () => {});
    return () => { stale = true; };
  }, [wantsFine]);

  const baseMap = (wantsFine ? baseMaps.fine : baseMaps.coarse) ?? baseMaps.coarse ?? baseMaps.fine;
  useEffect(() => {
    if (baseMap && size.w && canvasRef.current) drawBaseMap(canvasRef.current, baseMap, view, size);
  }, [baseMap, view, size, themeTick]);

  // Who is on the map has changed; a selection from before may be gone.
  useEffect(() => { setSelected(null); setMoved(null); }, [data]);

  function onPointerMove(e: React.PointerEvent) {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (!d.moving) {
      if (Math.hypot(dx, dy) < DRAG_PX) return;
      d.moving = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setMoved({ k: d.from.k, x: d.from.x + dx, y: d.from.y + dy });
  }

  const pick = (d: MapDot) => { setActiveKey(d.key); setSelected(new Set(d.places.map(placeKey))); };

  /** Brings a dot reached by keyboard into the picture. */
  function reach(d: MapDot) {
    setActiveKey(d.key);
    const x = d.x * view.k + view.x;
    const y = d.y * view.k + view.y;
    if (x < d.r || y < d.r || x > size.w - d.r || y > size.h - d.r) {
      setMoved({ k: view.k, x: size.w / 2 - d.x * view.k, y: size.h / 2 - d.y * view.k });
    }
    boxRef.current?.querySelector<SVGGElement>(`[data-dot="${d.key}"]`)?.focus({ preventScroll: true });
  }

  function onKeyDown(e: React.KeyboardEvent, d: MapDot) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(d); return; }
    if (e.key === 'Escape') { setSelected(null); return; }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    const next = nextDot(dots, d, e.key);
    if (next) reach(next);
  }

  function showPlace(key: string) {
    const place = data.places.find(p => placeKey(p) === key);
    if (!place) return;
    const [x, y] = project(place.lon, place.lat);
    const k = Math.max(view.k, PLACE_K);
    setMoved({ k, x: size.w / 2 - x * k, y: size.h / 2 - y * k });
    setSelected(new Set([key]));
  }

  const dotLabel = (d: MapDot) => t(d.places.length > 1 ? 'tree.mapDotMany' : 'tree.mapDot')
    .replace('{name}', d.name).replace('{people}', formatNumber(d.count))
    .replace('{more}', formatNumber(d.places.length - 1));
  // The tab stop has to be drawn, and so does whoever is selected on top.
  const order = [...dots].sort((a, b) => Number(isSelected(a)) - Number(isSelected(b)));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <p id="map-instructions" className="sr-only">{t('tree.instructionsMap')}</p>
        <div
          ref={boxRef}
          className="map-canvas relative min-h-[320px] w-full flex-1 cursor-grab touch-none overflow-hidden rounded-lg border active:cursor-grabbing"
          onPointerDown={e => {
            if (e.button === 0 && !(e.target as Element).closest('button')) {
              drag.current = { x: e.clientX, y: e.clientY, from: view, moving: false };
            }
          }}
          onPointerMove={onPointerMove}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        >
          <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 size-full" />
          <svg
            role="group"
            aria-label={t('tree.mapLabel')}
            aria-describedby="map-instructions"
            className="absolute inset-0 size-full select-none"
          >
            {size.w > 0 && order.map(d => {
              const chosen = isSelected(d);
              return (
                <g
                  key={d.key}
                  data-dot={d.key}
                  data-count={d.count}
                  role="button"
                  tabIndex={d === active ? 0 : -1}
                  aria-label={dotLabel(d)}
                  aria-pressed={chosen}
                  transform={`translate(${d.x * view.k + view.x} ${d.y * view.k + view.y})`}
                  className={`map-dot cursor-pointer outline-none ${chosen ? 'map-dot-chosen' : ''}`}
                  onClick={() => pick(d)}
                  onFocus={() => setActiveKey(d.key)}
                  onKeyDown={e => onKeyDown(e, d)}
                >
                  <title>{dotLabel(d)}</title>
                  {/* A village of one is a small target; this is what is pressed. */}
                  <circle r={Math.max(d.r, 12)} fill="transparent" />
                  {slices.get(d.key)!.map((s, _, all) => (all.length === 1
                    ? <circle key={s.branch} r={d.r} style={{ fill: branchFill(s.branch) }} />
                    : <path key={s.branch} d={slicePath(s, d.r)} style={{ fill: branchFill(s.branch) }} />))}
                  <circle r={d.r} className="map-dot-rim" />
                  {d.r >= 12 && (
                    <text textAnchor="middle" y={4} fontSize={d.count > 999 ? 11 : 12} className="map-dot-count">
                      {formatNumber(d.count)}
                    </text>
                  )}
                  {(labels.has(d.key) || chosen) && (
                    <text textAnchor="middle" y={d.r + 13} fontSize={12} className="map-dot-name">{d.name}</text>
                  )}
                </g>
              );
            })}
          </svg>
          <ChartZoom
            zoomPercent={Math.round((view.k / home.k) * 100)}
            onZoom={factor => setMoved(zoomAt(view, factor, size.w / 2, size.h / 2))}
            onReset={() => setMoved(null)}
          />
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          {t('tree.mapCredit')}{' '}
          <a href="https://www.geonames.org/" target="_blank" rel="noreferrer" className="underline underline-offset-2">GeoNames</a>
          {' (CC BY 4.0), Natural Earth'}
        </p>
      </div>
      <BirthplacePanel
        data={data}
        selected={selected}
        lineName={lineName}
        onlyLine={onlyLine}
        onOnlyLine={onOnlyLine}
        onShow={showPlace}
        onClear={() => setSelected(null)}
      />
    </div>
  );
}
