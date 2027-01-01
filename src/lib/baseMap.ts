import type { Position } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import coarseUrl from 'world-atlas/countries-50m.json?url';
import fineUrl from 'world-atlas/countries-10m.json?url';
import { project, unwrap, type MapSize, type MapView } from './mapView';

/**
 * The map under the dots: land, sea and national borders, nothing else.
 *
 * Shapes are projected once and kept as Path2D in world units, so a pan or a
 * zoom only changes the canvas transform. Each has its bounds, and those out
 * of view are skipped; the detailed coastline is far too long to draw whole.
 */
interface Shape { path: Path2D; x0: number; y0: number; x1: number; y1: number }
export interface BaseMap { land: Shape[]; borders: Shape[] }

function shape(rings: Position[][], close: boolean): Shape {
  const path = new Path2D();
  const s: Shape = { path, x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
  for (const ring of rings) {
    unwrap(ring).forEach(([lon, lat], i) => {
      const [x, y] = project(lon, lat);
      if (i) path.lineTo(x, y); else path.moveTo(x, y);
      s.x0 = Math.min(s.x0, x); s.x1 = Math.max(s.x1, x);
      s.y0 = Math.min(s.y0, y); s.y1 = Math.max(s.y1, y);
    });
    if (close) path.closePath();
  }
  return s;
}

/** The same shapes for the journey, which paints them once onto a sheet of its own. */
export function paintShapes(
  ctx: CanvasRenderingContext2D, map: BaseMap, k: number, colours: { land: string; coast: string; border: string },
) {
  ctx.lineJoin = 'round';
  ctx.fillStyle = colours.land;
  ctx.strokeStyle = colours.coast;
  ctx.lineWidth = 2.5 / k;
  for (const s of map.land) ctx.stroke(s.path);
  for (const s of map.land) ctx.fill(s.path, 'evenodd');
  ctx.strokeStyle = colours.border;
  ctx.lineWidth = 1.5 / k;
  for (const s of map.borders) ctx.stroke(s.path);
}

const loaded: Partial<Record<'coarse' | 'fine', Promise<BaseMap>>> = {};

/** Natural Earth outlines, by way of world-atlas; fetched when first needed. */
export function loadBaseMap(detail: 'coarse' | 'fine'): Promise<BaseMap> {
  // Fetched as data: imported, four megabytes of JSON are compiled as a script.
  const loading = loaded[detail] ??= (async () => {
    const [{ feature, mesh }, world] = await Promise.all([
      import('topojson-client'),
      fetch(detail === 'fine' ? fineUrl : coarseUrl)
        .then(res => res.json() as Promise<Topology<{ countries: GeometryCollection }>>),
    ]);
    const land = feature(world, world.objects.countries).features.flatMap(({ geometry: g }) =>
      (g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [])
        // Antarctica goes all the way round and has no edge to close along.
        .filter(rings => rings[0]!.some(([, lat]) => lat! > -60))
        .map(rings => shape(rings, true)));
    const borders = mesh(world, world.objects.countries, (a, b) => a !== b).coordinates
      .map(line => shape([line], false));
    return { land, borders };
  })();
  // A failed attempt must not be what every later one gets.
  loading.catch(() => { delete loaded[detail]; });
  return loading;
}

export function drawBaseMap(canvas: HTMLCanvasElement, map: BaseMap, view: MapView, { w, h }: MapSize) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  const style = getComputedStyle(canvas);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.setTransform(dpr * view.k, 0, 0, dpr * view.k, dpr * view.x, dpr * view.y);

  const seen = (s: Shape) => s.x1 * view.k + view.x > 0 && s.x0 * view.k + view.x < w
    && s.y1 * view.k + view.y > 0 && s.y0 * view.k + view.y < h;
  ctx.fillStyle = style.getPropertyValue('--map-land');
  // Stroked in its own colour as well, or a hair of sea shows between two countries.
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 0.7 / view.k;
  for (const s of map.land) if (seen(s)) { ctx.fill(s.path, 'evenodd'); ctx.stroke(s.path); }
  ctx.strokeStyle = style.getPropertyValue('--map-border');
  ctx.lineWidth = 1.2 / view.k;
  ctx.lineJoin = 'round';
  for (const s of map.borders) if (seen(s)) ctx.stroke(s.path);
}
