import type { Birthplace, BornPerson } from '../../lib/birthplaces';
import type { Branch } from './ahnentafel';

/**
 * The arithmetic of the birthplace map: where a point goes, how large its dot
 * is, and which dots have to be one. No DOM, so all of it can be tested.
 *
 * The world is a square of WORLD units in the Mercator projection. A view is
 * how that square lies on the screen: pixel = unit * k + offset.
 */
export const WORLD = 1000;
export interface MapView { k: number; x: number; y: number }
export interface MapSize { w: number; h: number }

export interface MapDot {
  /** The largest place in it, which also lends the dot its position. */
  key: string;
  name: string;
  x: number;
  y: number;
  /** In pixels: a dot keeps its size when the map is zoomed. */
  r: number;
  count: number;
  /** Largest first. */
  places: Birthplace[];
}

const MIN_K = 0.5;
const MAX_K = 1500;
/** A single village does not need to fill the screen. */
const MAX_FIT_K = 60;
const LABEL_CHAR = 6.6;
const LABEL_H = 15;

export const placeKey = (p: { lat: number; lon: number }): string => `${p.lat},${p.lon}`;

export function project(lon: number, lat: number): [number, number] {
  const phi = Math.max(-85, Math.min(85, lat)) * Math.PI / 180;
  return [
    (lon / 360 + 0.5) * WORLD,
    (0.5 - Math.log(Math.tan(Math.PI / 4 + phi / 2)) / (2 * Math.PI)) * WORLD,
  ];
}

/**
 * A line of longitudes without the jump at ±180°. Drawn as recorded, Russia
 * would close by way of Canada and cross the whole map as a band.
 */
export function unwrap(line: readonly (readonly number[])[]): [number, number][] {
  let turn = 0;
  return line.map(([lon, lat], i) => {
    if (i) {
      const step = lon! - line[i - 1]![0]!;
      if (step > 180) turn -= 360; else if (step < -180) turn += 360;
    }
    return [lon! + turn, lat!];
  });
}

/** By area, so that four times the people is twice the width. */
export const dotRadius = (count: number): number => Math.min(40, 3 + 1.35 * Math.sqrt(count));

export function clusterPlaces(places: readonly Birthplace[], k: number): MapDot[] {
  let dots: MapDot[] = [...places]
    .sort((a, b) => b.people.length - a.people.length)
    .map(p => {
      const [x, y] = project(p.lon, p.lat);
      return { key: placeKey(p), name: p.name, x, y, r: dotRadius(p.people.length), count: p.people.length, places: [p] };
    });
  // A dot grows as it takes others in and may then reach one it did not reach
  // before, so the pass is repeated until nothing moves.
  for (let before = Infinity; dots.length < before;) {
    before = dots.length;
    const kept: MapDot[] = [];
    for (const dot of dots.sort((a, b) => b.count - a.count)) {
      const host = kept.find(d => Math.hypot(d.x - dot.x, d.y - dot.y) * k < d.r + dot.r * 0.25);
      if (!host) { kept.push(dot); continue; }
      host.count += dot.count;
      host.r = dotRadius(host.count);
      host.places.push(...dot.places);
    }
    dots = kept;
  }
  for (const d of dots) d.places.sort((a, b) => b.people.length - a.people.length);
  return dots.sort((a, b) => b.count - a.count);
}

/** The view that shows where most people are: the outermost 3 % may fall outside. */
export function fitPlaces(places: readonly Birthplace[], { w, h }: MapSize): MapView {
  const spread = (axis: 0 | 1): [number, number] => {
    const points = places
      .map(p => ({ at: project(p.lon, p.lat)[axis], n: p.people.length }))
      .sort((a, b) => a.at - b.at);
    const total = points.reduce((sum, p) => sum + p.n, 0);
    const reach = (share: number) => {
      let sum = 0;
      return points.find(p => (sum += p.n) > total * share)?.at ?? points[points.length - 1]!.at;
    };
    return [reach(0.03), reach(0.97)];
  };
  if (!places.length) {
    const k = Math.min(w, h) / WORLD;
    return { k, x: (w - WORLD * k) / 2, y: (h - WORLD * k) / 2 };
  }
  const [x0, x1] = spread(0);
  const [y0, y1] = spread(1);
  const k = Math.max(MIN_K, Math.min(MAX_FIT_K,
    (w * 0.8) / Math.max(x1 - x0, 1e-6), (h * 0.8) / Math.max(y1 - y0, 1e-6)));
  return { k, x: w / 2 - ((x0 + x1) / 2) * k, y: h / 2 - ((y0 + y1) / 2) * k };
}

export function zoomAt(view: MapView, factor: number, px: number, py: number): MapView {
  const k = Math.max(MIN_K, Math.min(MAX_K, view.k * factor));
  const real = k / view.k;
  return { k, x: px - (px - view.x) * real, y: py - (py - view.y) * real };
}

/** The dot an arrow key leads to: the closest one that lies mostly that way. */
export function nextDot(dots: readonly MapDot[], from: MapDot, key: string): MapDot | undefined {
  const dir = ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] } as Record<string, [number, number]>)[key];
  if (!dir) return undefined;
  let best: MapDot | undefined;
  let least = Infinity;
  for (const d of dots) {
    const along = (d.x - from.x) * dir[0] + (d.y - from.y) * dir[1];
    const aside = Math.abs((d.x - from.x) * dir[1]) + Math.abs((d.y - from.y) * dir[0]);
    if (d === from || along <= 0 || aside > along * 2) continue;
    const cost = along + aside * 2;
    if (cost < least) { least = cost; best = d; }
  }
  return best;
}

/** Which dots have room for their name underneath, the largest asked first. */
export function placeLabels(dots: readonly MapDot[], k: number): Set<string> {
  const named = new Set<string>();
  const taken: { x0: number; x1: number; y0: number; y1: number }[] = [];
  for (const d of dots) {
    const half = (d.name.length * LABEL_CHAR) / 2;
    const top = d.y * k + d.r + 2;
    const box = { x0: d.x * k - half, x1: d.x * k + half, y0: top, y1: top + LABEL_H };
    const covered = taken.some(b => b.x0 < box.x1 && b.x1 > box.x0 && b.y0 < box.y1 && b.y1 > box.y0)
      || dots.some(o => o !== d
        && o.x * k + o.r > box.x0 && o.x * k - o.r < box.x1 && o.y * k + o.r > box.y0 && o.y * k - o.r < box.y1);
    if (covered) continue;
    taken.push(box);
    named.add(d.key);
  }
  return named;
}

export interface BranchSlice { branch: Branch | null; count: number; from: number; to: number }
/** Fixed, so that the same line is found in the same corner of every dot. */
const SLICE_ORDER: (Branch | null)[] = ['ff', 'fm', 'mf', 'mm', 'focus', null];

/** How a group of people divides between the lines, as shares of a full turn. */
export function branchSlices(people: readonly BornPerson[]): BranchSlice[] {
  let sum = 0;
  return SLICE_ORDER.flatMap(branch => {
    const count = people.filter(p => p.branch === branch).length;
    if (!count) return [];
    const from = sum / people.length;
    sum += count;
    return [{ branch, count, from, to: sum / people.length }];
  });
}

/** One slice of a dot, clockwise from the top. */
export function slicePath({ from, to }: BranchSlice, r: number): string {
  const at = (turn: number) => `${r * Math.sin(turn * 2 * Math.PI)} ${-r * Math.cos(turn * 2 * Math.PI)}`;
  return `M0 0L${at(from)}A${r} ${r} 0 ${to - from > 0.5 ? 1 : 0} 1 ${at(to)}Z`;
}

/** The colours of the direct line; the two that chart has no use for are the map's own. */
export const branchFill = (branch: Branch | null): string => (branch === null ? 'var(--map-other)'
  : branch === 'focus' ? 'var(--map-shared)' : `var(--branch-${branch}-stroke)`);
