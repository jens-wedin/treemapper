import type { JourneyData } from '../../lib/journey';
import { branchOf, type AncestorSlot } from './ahnentafel';
import { displayName } from './i18n';

const GENERATION = 30;
/** More years than this between parent and child is a mistake or a date like "the 1600s". */
const WIDEST = 100;
const GRANDPARENTS = [4, 5, 6, 7];

/**
 * The direct line in the shape the journey's scene draws. It is made from what
 * the chart already shows rather than asked for, so both name the same people.
 * There is no map behind it, so nobody has a place.
 */
export function lineAsTree(slots: readonly AncestorSlot[], now = new Date().getFullYear()): JourneyData {
  const ordered = [...slots].sort((a, b) => a.ahnentafel - b.ahnentafel);
  const at = new Map(ordered.map(s => [s.ahnentafel, s.person] as const));
  const root = ordered[0];
  if (!root) return { people: [], threads: [], focus: null, grandparents: [] };

  const people = new Map<string, JourneyData['people'][number]>();
  const limbs = new Map<string, [parent: string, child: string]>();
  for (const { ahnentafel, person } of ordered) {
    const child = at.get(ahnentafel >> 1);
    if (child) limbs.set(`${person.id}>${child.id}`, [person.id, child.id]);
    if (people.has(person.id)) continue;

    let year = person.birthYear;
    if (child) {
      const born = people.get(child.id)!.year;
      if (year === null || year >= born || born - year > WIDEST) year = null;
      year ??= born - GENERATION;
    } else if (year === null) {
      const parents = [2, 3].flatMap(n => at.get(n)?.birthYear ?? []);
      year = parents.length ? Math.max(...parents) + GENERATION : now;
    }
    people.set(person.id, {
      id: person.id, name: displayName(person), year, guessed: year !== person.birthYear,
      branch: branchOf(ahnentafel), lat: 0, lon: 0, place: null,
    });
  }

  const sorted = [...people.values()].sort((a, b) => a.year - b.year);
  const index = new Map(sorted.map((p, i) => [p.id!, i] as const));
  return {
    people: sorted,
    threads: [...limbs.values()].map(([parent, child]) => [index.get(parent)!, index.get(child)!]),
    focus: index.get(root.person.id)!,
    grandparents: GRANDPARENTS.flatMap(n => {
      const who = at.get(n);
      return who ? [{ branch: branchOf(n), name: displayName(who) }] : [];
    }),
  };
}
