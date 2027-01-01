import { describe, expect, it } from 'vitest';
import { growTree, limb, viewOfTree } from './journeyTree';

// 0 the person, 1 father, 2 mother, 3 and 4 the father's parents, 5 a stranger.
const people = [
  { year: 1974, branch: 'focus' }, { year: 1942, branch: 'ff' }, { year: 1948, branch: 'mm' },
  { year: 1910, branch: 'ff' }, { year: 1912, branch: 'fm' }, { year: 1900, branch: null },
] as const;
const threads = [[4, 1], [3, 1], [2, 0], [1, 0]] as const;
const far = ([x, y, z]: readonly number[]) => Math.hypot(x!, y!, z!);

describe('the grown tree', () => {
  const tree = growTree(people, threads, 0);
  it('roots the person at the bottom, in the middle', () => {
    expect(tree.get(0)!.spot).toEqual([0, 0, 0]);
  });
  it('puts everybody else above, farther out the earlier they were born', () => {
    for (const i of [1, 2, 3, 4]) expect(tree.get(i)!.spot[1]).toBeGreaterThan(0);
    expect(far(tree.get(3)!.spot)).toBeGreaterThan(far(tree.get(1)!.spot));
  });
  it("keeps the father's side on the left, with the father's father outermost", () => {
    const x = (i: number) => tree.get(i)!.spot[0];
    expect(x(1)).toBeLessThan(x(2));
    expect(x(3)).toBeLessThan(x(4));
  });
  it('leaves out everybody who is not in the line', () => {
    expect(tree.has(5)).toBe(false);
  });
  it('makes a limb thicker the more it carries', () => {
    expect(tree.get(1)!.thick).toBeGreaterThan(tree.get(2)!.thick);
  });
  it('places an ancestor once when two lines lead to them, and survives a loop', () => {
    expect(growTree(people, [...threads, [3, 2]], 0).size).toBe(5);
    expect(growTree(people, [...threads, [0, 3]], 0).size).toBe(5);
  });
});

describe('a limb', () => {
  it('runs from the parent down to the child, leaving the person straight up', () => {
    const points = limb([-10, 10, 0], [0, 0, 0], 20);
    expect(points[0]).toEqual([-10, 10, 0]);
    expect(points.at(-1)).toEqual([0, 0, 0]);
    const [x, y] = points.at(-2)!;
    expect(y).toBeGreaterThan(Math.abs(x) * 3);
  });
});

describe('the view of the tree', () => {
  it('backs away as the tree grows, and farther on a narrow screen', () => {
    expect(viewOfTree(1600, 1974, 2).distance).toBeGreaterThan(viewOfTree(1900, 1974, 2).distance);
    expect(viewOfTree(1600, 1974, 0.6).distance).toBeGreaterThan(viewOfTree(1600, 1974, 2).distance);
  });
});
