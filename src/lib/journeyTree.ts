/**
 * The journey drawn as a tree: the person at the root, every ancestor farther
 * out the earlier they were born. Pure geometry, like `journeyScene.ts`.
 */
import type { Point } from './journeyScene';

const PER_YEAR = 0.14;
/** How far the crown leans to either side of straight up. */
const SPREAD = 68 * Math.PI / 180;
const ORDER = ['ff', 'fm', 'mf', 'mm'];

export interface Grown { spot: Point; thick: number }
interface Somebody { year: number; branch: string | null }

/** How far from the root a year lies. */
export const reach = (year: number, ground: number): number => Math.max(0, ground - year) * PER_YEAR;

export function growTree(people: readonly Somebody[], threads: readonly (readonly [number, number])[], root: number): Map<number, Grown> {
  const parents = new Map<number, number[]>();
  for (const [parent, child] of threads) parents.set(child, [...(parents.get(child) ?? []), parent]);
  const rank = (i: number) => ORDER.indexOf(people[i]!.branch ?? '');

  // An ancestor two lines lead to grows on the nearer one only.
  const limbs = new Map<number, number[]>([[root, []]]);
  const reached = [root];
  for (const i of reached) {
    for (const p of [...(parents.get(i) ?? [])].sort((a, b) => rank(a) - rank(b))) {
      if (limbs.has(p)) continue;
      limbs.set(p, []);
      limbs.get(i)!.push(p);
      reached.push(p);
    }
  }
  const tips = new Map<number, number>();
  for (const i of [...reached].reverse()) tips.set(i, limbs.get(i)!.reduce((n, p) => n + tips.get(p)!, 0) || 1);

  const tree = new Map<number, Grown>();
  const from = new Map([[root, 0]]);
  const all = tips.get(root)!;
  for (const i of reached) {
    const n = tips.get(i)!;
    const first = from.get(i)!;
    const angle = ((first + n / 2) / all * 2 - 1) * SPREAD;
    const r = reach(people[i]!.year, people[root]!.year);
    // A little depth, so that it is a tree and not a drawing of one.
    const spot: Point = i === root ? [0, 0, 0] : [Math.sin(angle) * r, Math.cos(angle) * r, Math.sin(first * 2.4) * r * 0.1];
    tree.set(i, { spot, thick: 0.6 + Math.log2(n) * 0.55 });
    let next = first;
    for (const p of limbs.get(i)!) { from.set(p, next); next += tips.get(p)!; }
  }
  return tree;
}

/** From parent to child, both ends pointing away from the root as a growing branch does. */
export function limb(parent: Point, child: Point, steps: number): Point[] {
  const length = Math.hypot(parent[0] - child[0], parent[1] - child[1], parent[2] - child[2]);
  const outward = (p: Point): Point => {
    const r = Math.hypot(...p);
    return r ? [p[0] / r, p[1] / r, p[2] / r] : [0, 1, 0];
  };
  const [u, v] = [outward(parent), outward(child)];
  const mix = (k: 0 | 1 | 2, s: number) => {
    const r = 1 - s;
    return r ** 3 * parent[k] + 3 * r * r * s * (parent[k] - u[k] * length * 0.3)
      + 3 * r * s * s * (child[k] + v[k] * length * 0.45) + s ** 3 * child[k];
  };
  return Array.from({ length: steps + 1 }, (_, i): Point =>
    (i === 0 ? parent : i === steps ? child : [mix(0, i / steps), mix(1, i / steps), mix(2, i / steps)]));
}

/** Where the camera looks between chapters: the whole tree, as tall as it is by then. */
export function viewOfTree(year: number, ground: number, aspect: number): { target: Point; distance: number } {
  const height = reach(year, ground);
  return { target: [0, 3 + height * 0.42, 0], distance: (20 + height * 1.5) * Math.max(1, 1.7 / aspect) };
}
