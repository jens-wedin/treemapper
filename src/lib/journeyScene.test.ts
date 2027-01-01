import { describe, expect, it } from 'vitest';
import { heightOf, lineTo, readingTime, startClock, tick, threadCurve, toScene, YEARS_PER_SECOND, SWAY, liftAbove, overMap, sway } from './journeyScene';

const chapters = [{ year: 1628, title: 'A', text: 'x'.repeat(150) }, { year: 1752, title: 'B', text: 'y' }];

describe('the map', () => {
  it('puts north away from the viewer and east to the right', () => {
    const [x0, z0] = toScene(17, 60);
    const [x1, z1] = toScene(18, 61);
    expect(x1).toBeGreaterThan(x0);
    expect(z1).toBeLessThan(z0);
  });
  it('lets later years lie higher, evenly', () => {
    expect(heightOf(1700) - heightOf(1600)).toBeCloseTo(heightOf(1800) - heightOf(1700));
    expect(heightOf(1700)).toBeGreaterThan(heightOf(1600));
  });
});

describe('a thread', () => {
  it('starts at the parent, ends at the child and never goes back in time', () => {
    const points = threadCurve([0, 0, 0], [5, 4, -3], 12);
    expect(points[0]).toEqual([0, 0, 0]);
    expect(points.at(-1)).toEqual([5, 4, -3]);
    for (let i = 1; i < points.length; i++) expect(points[i]![1]).toBeGreaterThan(points[i - 1]![1]);
  });
});

describe('the clock', () => {
  it('moves the years on', () => {
    expect(tick(startClock(1700), 1, [], 2027).year).toBe(1700 + YEARS_PER_SECOND);
  });
  it('hurries through the centuries that hold almost nobody', () => {
    expect(tick(startClock(1480), 1, [], 2027).year - 1480).toBeGreaterThan(YEARS_PER_SECOND * 2);
  });
  it('stops exactly at a chapter instead of passing it', () => {
    const clock = tick(startClock(1627), 1, chapters, 2027);
    expect(clock).toMatchObject({ year: 1628, chapter: 0 });
    expect(clock.hold).toBe(readingTime(chapters[0]!));
  });
  it('stays there while it is read, then goes on without stopping at it again', () => {
    let clock = tick(startClock(1627), 1, chapters, 2027);
    clock = tick(clock, clock.hold - 1, chapters, 2027);
    expect(clock).toMatchObject({ year: 1628, chapter: 0 });
    clock = tick(tick(clock, 1.5, chapters, 2027), 1, chapters, 2027);
    expect(clock.chapter).toBeNull();
    expect(clock.year).toBeGreaterThan(1628);
  });
  it('stops at each of two chapters in the same year', () => {
    const twins = [chapters[0]!, { ...chapters[0]!, title: 'C' }];
    let clock = tick(startClock(1627), 1, twins, 2027);
    clock = tick(clock, clock.hold, twins, 2027);
    expect(tick(clock, 0.1, twins, 2027)).toMatchObject({ year: 1628, chapter: 1 });
  });
  it('ends at the last year', () => {
    expect(tick(startClock(2026), 5, [], 2027)).toMatchObject({ year: 2027, done: true });
  });
  it('does not stop at chapters already behind it when started from a later year', () => {
    expect(tick(startClock(1700), 1, chapters, 2027).chapter).toBeNull();
  });
});

describe('the way from an ancestor', () => {
  it('follows the threads down to the focus', () => {
    // 0 -> 2 -> 3, and 1 -> 3
    expect(lineTo([[0, 2], [1, 3], [2, 3]], 0)).toEqual([0, 2]);
  });
  it('takes both ways when the same ancestor is reached twice', () => {
    expect(lineTo([[0, 1], [0, 2], [1, 3], [2, 3]], 0)).toEqual([0, 1, 2, 3]);
  });
});

describe('keeping the world the right way up', () => {
  it('turns back at the edge, so the slow turn never ends up looking from the north', () => {
    let at = { angle: 0, direction: 1 as 1 | -1 };
    const seen: number[] = [];
    for (let i = 0; i < 4000; i++) { at = sway(at.angle, at.direction, 0.01); seen.push(at.angle); }
    expect(Math.max(...seen)).toBeLessThanOrEqual(SWAY + 0.011);
    expect(Math.min(...seen)).toBeGreaterThanOrEqual(-SWAY - 0.011);
    expect(Math.min(...seen)).toBeLessThan(0);
  });

  it('heads inwards from wherever the viewer left it', () => {
    expect(sway(SWAY + 0.3, 1, 0.01).angle).toBeLessThan(SWAY + 0.3);
    expect(sway(-SWAY - 0.3, -1, 0.01).angle).toBeGreaterThan(-SWAY - 0.3);
  });

  it('lifts a camera the map has risen past, and leaves one above it alone', () => {
    expect(5 + liftAbove(5, 12)).toBeGreaterThan(12);
    expect(liftAbove(40, 12)).toBe(0);
  });
});

describe('standing on the map', () => {
  it('lights somebody up on the map itself and lifts them as the years pass', () => {
    expect(overMap(1700, 1700)).toBe(0);
    expect(overMap(1700, 1800)).toBeGreaterThan(overMap(1700, 1750));
  });

  it('puts a parent above the child', () => {
    expect(overMap(1700, 2027)).toBeGreaterThan(overMap(1730, 2027));
  });
});
