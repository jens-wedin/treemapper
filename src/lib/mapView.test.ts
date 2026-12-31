import { describe, expect, it } from 'vitest';
import { branchSlices, clusterPlaces, dotRadius, fitPlaces, nextDot, placeLabels, project, unwrap, zoomAt } from './mapView';

const place = (name: string, lat: number, lon: number, count: number) => ({
  name, lat, lon, people: Array.from({ length: count }, (_, i) => ({ id: `${name}${i}`, givenName: null, surname: null, birthYear: null, branch: null })),
});
const alno = place('Alnö', 62.43, 17.43, 38);
const timra = place('Timrå', 62.49, 17.33, 37);
const umea = place('Umeå', 63.83, 20.26, 30);
const chicago = place('Chicago', 41.85, -87.65, 2);

describe('project', () => {
  it('puts north up and east to the right', () => {
    const [ax, ay] = project(alno.lon, alno.lat);
    const [ux, uy] = project(umea.lon, umea.lat);
    expect(ux).toBeGreaterThan(ax);
    expect(uy).toBeLessThan(ay);
  });
  it('stays finite at the pole', () => {
    expect(project(0, -90).every(Number.isFinite)).toBe(true);
  });
});

describe('unwrap', () => {
  it('carries a coast across the date line instead of back around the world', () => {
    expect(unwrap([[179, 65], [-179, 66], [-170, 66], [178, 68]])).toEqual([[179, 65], [181, 66], [190, 66], [178, 68]]);
  });
  it('leaves an ordinary coast alone', () => {
    expect(unwrap([[17, 62], [18, 63]])).toEqual([[17, 62], [18, 63]]);
  });
});

describe('dotRadius', () => {
  it('grows with the number of people, but never fills the map', () => {
    expect(dotRadius(10)).toBeGreaterThan(dotRadius(1));
    expect(dotRadius(190)).toBeGreaterThan(dotRadius(60));
    expect(dotRadius(100_000)).toBeLessThanOrEqual(44);
  });
});

describe('clusterPlaces', () => {
  it('joins places that would overlap, under the name of the largest', () => {
    const dots = clusterPlaces([timra, alno, umea], 10);
    expect(dots.map(d => [d.name, d.count])).toEqual([['Alnö', 75], ['Umeå', 30]]);
    expect(dots[0]!.places.map(p => p.name)).toEqual(['Alnö', 'Timrå']);
  });
  it('takes them apart again when zoomed in', () => {
    expect(clusterPlaces([alno, timra], 800)).toHaveLength(2);
  });
  it('never loses anybody', () => {
    for (const k of [1, 5, 20, 100, 800]) {
      expect(clusterPlaces([alno, timra, umea, chicago], k).reduce((n, d) => n + d.count, 0)).toBe(107);
    }
  });
  it('leaves no two dots with their centres inside each other', () => {
    const many = Array.from({ length: 60 }, (_, i) => place(`p${i}`, 60 + (i % 8) * 0.4, 14 + i * 0.09, 1 + (i * 7) % 40));
    const dots = clusterPlaces(many, 14);
    for (const a of dots) for (const b of dots) {
      if (a !== b) expect(Math.hypot((a.x - b.x) * 14, (a.y - b.y) * 14)).toBeGreaterThan(Math.max(a.r, b.r));
    }
  });
});

describe('fitPlaces', () => {
  const size = { w: 1000, h: 700 };
  it('opens on where most people are, not on the one who emigrated', () => {
    const view = fitPlaces([alno, timra, umea, chicago], size);
    const [x, y] = project(umea.lon, umea.lat);
    expect(x * view.k + view.x).toBeGreaterThan(0);
    expect(x * view.k + view.x).toBeLessThan(1000);
    expect(y * view.k + view.y).toBeGreaterThan(0);
    const [cx] = project(chicago.lon, chicago.lat);
    expect(cx * view.k + view.x).toBeLessThan(0);
  });
  it('does not zoom without end on a single place', () => {
    expect(fitPlaces([alno], size).k).toBeLessThanOrEqual(60);
  });
  it('shows the world when there is nobody', () => {
    expect(fitPlaces([], size).k).toBeCloseTo(0.7, 1);
  });
});

describe('zoomAt', () => {
  it('keeps the point under the pointer where it is', () => {
    const before = { k: 10, x: -300, y: -200 };
    const after = zoomAt(before, 2, 400, 300);
    expect((400 - after.x) / after.k).toBeCloseTo((400 - before.x) / before.k);
    expect(after.k).toBe(20);
  });
  it('stops at its limits', () => {
    expect(zoomAt({ k: 10, x: 0, y: 0 }, 1e6, 0, 0).k).toBe(1500);
    expect(zoomAt({ k: 10, x: 0, y: 0 }, 1e-6, 0, 0).k).toBe(0.5);
  });
});

describe('nextDot', () => {
  const dots = clusterPlaces([alno, umea, chicago], 10);
  const by = (name: string) => dots.find(d => d.name === name)!;
  it('goes to the closest dot in the direction of the arrow', () => {
    expect(nextDot(dots, by('Alnö'), 'ArrowRight')?.name).toBe('Umeå');
    expect(nextDot(dots, by('Umeå'), 'ArrowLeft')?.name).toBe('Alnö');
    expect(nextDot(dots, by('Umeå'), 'ArrowRight')).toBeUndefined();
  });
});

describe('placeLabels', () => {
  it('names the largest first and leaves out a name that would cover another dot', () => {
    const dots = clusterPlaces([alno, timra, umea], 130);
    const named = placeLabels(dots, 130);
    expect(named.has(dots[0]!.key)).toBe(true);
    expect(named.size).toBeLessThanOrEqual(dots.length);
  });
});

describe('branchSlices', () => {
  const of = (...branches: ('ff' | 'mm' | null)[]) => branchSlices(branches.map((branch, i) => (
    { id: String(i), givenName: null, surname: null, birthYear: null, branch })));
  it('shares the dot by how many belong to each line, always in the same order', () => {
    expect(of('mm', 'ff', 'mm', null).map(s => [s.branch, s.count, s.from, s.to]))
      .toEqual([['ff', 1, 0, 0.25], ['mm', 2, 0.25, 0.75], [null, 1, 0.75, 1]]);
  });
  it('is one whole when all belong to the same line', () => {
    expect(of('ff', 'ff')).toEqual([{ branch: 'ff', count: 2, from: 0, to: 1 }]);
  });
});
