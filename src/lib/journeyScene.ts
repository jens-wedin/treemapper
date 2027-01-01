import { project } from './mapView';

/**
 * The arithmetic of the journey: the map lies flat and height is time. No
 * three.js and no DOM, so where things go and when it stops can be tested.
 */
export type Point = [x: number, y: number, z: number];

/** Roughly the middle of Sweden, where the scene has its origin. */
const [ORIGIN_X, ORIGIN_Y] = project(16.5, 61.5);
export const FLOOR_YEAR = 1480;
const HEIGHT_PER_YEAR = 0.16;

export const YEARS_PER_SECOND = 5;
/** Before this the register holds a handful of people. */
const CROWDED_FROM = 1600;
const HURRY = 6;

export function toScene(lon: number, lat: number): [x: number, z: number] {
  const [x, y] = project(lon, lat);
  return [x - ORIGIN_X, y - ORIGIN_Y];
}
export const heightOf = (year: number): number => (year - FLOOR_YEAR) * HEIGHT_PER_YEAR;
/** How far over the map somebody stands: on it when born, higher with every year since. */
export const overMap = (born: number, now: number): number => heightOf(now) - heightOf(born);

/** Where the camera looks between chapters: near the map at first, then back to fit the years. */
export function viewAt(year: number, ground: number): { target: Point; distance: number } {
  const height = overMap(year, ground);
  return { target: [0, 3 + height * 0.3, 0], distance: 48 + height * 1.15 };
}

/** People of one village share a point on the map, so each stands a little aside. */
export function standAside(index: number): [x: number, z: number] {
  const angle = index * 2.39996;
  const r = 0.28 * Math.sqrt((index * 0.618034) % 1);
  return [Math.cos(angle) * r, Math.sin(angle) * r];
}

/** Leaves the parent and reaches the child straight up, as a plant would. */
export function threadCurve(from: Point, to: Point, steps: number): Point[] {
  const rise = Math.max(0, to[1] - from[1]) / 2;
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    if (i === 0) return from;
    if (i === steps) return to;
    const s = i / steps;
    const r = 1 - s;
    const [a, b, c, d] = [r ** 3, 3 * r * r * s, 3 * r * s * s, s ** 3];
    return [
      (a + b) * from[0] + (c + d) * to[0],
      a * from[1] + b * (from[1] + rise) + c * (to[1] - rise) + d * to[1],
      (a + b) * from[2] + (c + d) * to[2],
    ];
  });
}

export interface Stop { year: number; title: string; text: string }
export interface Clock {
  year: number;
  /** The chapter being read, if any. */
  chapter: number | null;
  /** Seconds left of it. */
  hold: number;
  /** The first chapter still ahead. Null until it is known. */
  next: number | null;
  done: boolean;
}

/** A slow reader's pace, and a moment to look around. */
export const readingTime = (c: Pick<Stop, 'title' | 'text'>): number => 5 + (c.title.length + c.text.length) / 13;

export const startClock = (year: number): Clock => ({ year, chapter: null, hold: 0, next: null, done: false });

/** Backwards through the years to `begin`. `chapters` with the latest first. */
export function tick(clock: Clock, seconds: number, chapters: readonly Stop[], begin: number): Clock {
  if (clock.chapter !== null && clock.hold > seconds) return { ...clock, hold: clock.hold - seconds };
  if (clock.chapter !== null) return { ...clock, chapter: null, hold: 0, next: clock.chapter + 1 };

  const ahead = chapters.findIndex(c => c.year <= clock.year);
  const next = clock.next ?? (ahead === -1 ? chapters.length : ahead);
  const year = clock.year - seconds * YEARS_PER_SECOND * (clock.year < CROWDED_FROM ? HURRY : 1);
  const stop = chapters[next];
  if (stop && stop.year >= Math.max(year, begin)) {
    return { year: stop.year, chapter: next, hold: readingTime(stop), next, done: false };
  }
  return { year: Math.max(year, begin), chapter: null, hold: 0, next, done: year <= begin };
}

/** The threads that lead from one ancestor to the person it is all about. */
export function lineTo(threads: readonly (readonly [number, number])[], from: number): number[] {
  const reached = new Set([from]);
  const found = new Set<number>();
  for (let grew = true; grew;) {
    grew = false;
    threads.forEach(([parent, child], i) => {
      if (found.has(i) || !reached.has(parent)) return;
      found.add(i);
      reached.add(child);
      grew = true;
    });
  }
  return [...found].sort((a, b) => a - b);
}

/** How far the picture turns by itself to either side of looking north, in radians. */
export const SWAY = 0.6;

/** The slow turn: out to one side and back again, so south never ends up at the top. */
export function sway(angle: number, direction: 1 | -1, by: number): { angle: number; direction: 1 | -1 } {
  const heading = angle >= SWAY ? -1 : angle <= -SWAY ? 1 : direction;
  return { angle: angle + heading * by, direction: heading };
}

/** Least height of the camera over the map. From below, the map reads back to front. */
const CLEARANCE = 1.5;
export const liftAbove = (eye: number, map: number) => Math.max(0, map + CLEARANCE - eye);
