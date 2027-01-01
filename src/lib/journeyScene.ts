import { project } from './mapView';

/**
 * The arithmetic of the journey: the map lies flat and height is time. No
 * three.js and no DOM, so where things go and when it stops can be tested.
 */
export type Point = [x: number, y: number, z: number];

/** Roughly the middle of Sweden, where the scene has its origin. */
const [ORIGIN_X, ORIGIN_Y] = project(16.5, 61.5);

export const YEARS_PER_SECOND = 5;
/** Before this the register holds a handful of people. */
const CROWDED_FROM = 1600;
const HURRY = 6;

export function toScene(lon: number, lat: number): [x: number, z: number] {
  const [x, y] = project(lon, lat);
  return [x - ORIGIN_X, y - ORIGIN_Y];
}

/** Where the camera looks between chapters: close at first, then back to take in the spread. */
export function viewAt(year: number, start: number, goesSouth = false): { target: Point; distance: number } {
  // Where the oldest threads lead off the Swedish map, the view follows them.
  const back = Math.min(1, (start - year) / 250);
  const south = !goesSouth ? 0 : Math.min(1, Math.max(0, start - year - 250) / 100);
  return { target: [-south * 9, 0, 1 + south * 30], distance: 44 + back * 34 + south * 26 };
}

/** People of one village share a point on the map, so they lie around it like seeds. */
export function standAside(nth: number): [x: number, z: number] {
  const angle = nth * 2.39996;
  const r = 0.07 * Math.sqrt(nth);
  return [Math.cos(angle) * r, Math.sin(angle) * r];
}

/** From one birthplace to another in a bow over the map, higher the farther apart they are. */
export function arc(from: Point, to: Point, steps: number): Point[] {
  const top = 0.35 + Math.hypot(to[0] - from[0], to[2] - from[2]) * 0.22;
  return Array.from({ length: steps + 1 }, (_, i): Point => {
    if (i === 0) return from;
    if (i === steps) return to;
    const s = i / steps;
    return [from[0] + (to[0] - from[0]) * s, Math.sin(s * Math.PI) * top, from[2] + (to[2] - from[2]) * s];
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
