import { describe, expect, it } from 'vitest';
import { arc, lineTo, readingTime, startClock, tick, toScene, YEARS_PER_SECOND, SWAY, liftAbove, standAside, sway, viewAt } from './journeyScene';

const chapters = [{ year: 1628, title: 'A', text: 'x'.repeat(150) }, { year: 1752, title: 'B', text: 'y' }];

describe('the map', () => {
  it('puts north away from the viewer and east to the right', () => {
    const [x0, z0] = toScene(17, 60);
    const [x1, z1] = toScene(18, 61);
    expect(x1).toBeGreaterThan(x0);
    expect(z1).toBeLessThan(z0);
  });
});

describe('a thread', () => {
  it('leaves one birthplace, rises over the map and lands on the other', () => {
    const points = arc([0, 0, 0], [5, 0, -3], 12);
    expect(points[0]).toEqual([0, 0, 0]);
    expect(points.at(-1)).toEqual([5, 0, -3]);
    for (const [, y] of points.slice(1, -1)) expect(y).toBeGreaterThan(0);
  });
  it('rises higher the farther it goes, and a little even within one village', () => {
    const top = (to: [number, number, number]) => Math.max(...arc([0, 0, 0], to, 12).map(p => p[1]));
    expect(top([20, 0, 0])).toBeGreaterThan(top([4, 0, 0]));
    expect(top([0.1, 0, 0])).toBeGreaterThan(0.1);
  });
});

describe('people of one village', () => {
  it('all lie apart, closest together in the middle', () => {
    const spots = Array.from({ length: 60 }, (_, i) => standAside(i));
    expect(spots[0]).toEqual([0, 0]);
    const gaps = spots.flatMap(([x, z], i) => spots.slice(i + 1).map(([u, v]) => Math.hypot(x - u, z - v)));
    expect(Math.min(...gaps)).toBeGreaterThan(0.05);
  });
});

describe('the clock', () => {
  const told = [...chapters].sort((a, b) => b.year - a.year);
  const oldest = told.length - 1;

  it('moves the years backwards', () => {
    expect(tick(startClock(1900), 1, [], 1480).year).toBe(1900 - YEARS_PER_SECOND);
  });
  it('hurries through the centuries that hold almost nobody', () => {
    expect(1560 - tick(startClock(1560), 1, [], 1480).year).toBeGreaterThan(YEARS_PER_SECOND * 2);
  });
  it('stops exactly at a chapter instead of passing it', () => {
    const clock = tick(startClock(1629), 1, told, 1480);
    expect(clock).toMatchObject({ year: 1628, chapter: oldest });
    expect(clock.hold).toBe(readingTime(told[oldest]!));
  });
  it('stays there while it is read, then goes on without stopping at it again', () => {
    let clock = tick(startClock(1629), 1, told, 1480);
    clock = tick(clock, clock.hold - 1, told, 1480);
    expect(clock).toMatchObject({ year: 1628, chapter: oldest });
    clock = tick(tick(clock, 1.5, told, 1480), 1, told, 1480);
    expect(clock.chapter).toBeNull();
    expect(clock.year).toBeLessThan(1628);
  });
  it('stops at each of two chapters in the same year', () => {
    const twins = [told[oldest]!, { ...told[oldest]!, title: 'C' }];
    let clock = tick(startClock(1629), 1, twins, 1480);
    clock = tick(clock, clock.hold, twins, 1480);
    expect(tick(clock, 0.1, twins, 1480)).toMatchObject({ year: 1628, chapter: 1 });
  });
  it('ends at the first year', () => {
    expect(tick(startClock(1481), 5, [], 1480)).toMatchObject({ year: 1480, done: true });
  });
  it('does not stop at chapters already behind it when started from an earlier year', () => {
    expect(tick(startClock(1600), 1, told, 1480).chapter).toBeNull();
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

describe('the view', () => {
  it('starts close to the person and backs away as the years pile up', () => {
    const [near, far] = [viewAt(1974, 1974), viewAt(1600, 1974)];
    expect(far.distance).toBeGreaterThan(near.distance * 1.5);
  });
  it('moves south at the end only when somebody came from there', () => {
    expect(viewAt(1500, 1974, true).target[2]).toBeGreaterThan(20);
    expect(viewAt(1500, 1974, false).target[2]).toBeLessThan(5);
  });
});
