import { describe, it, expect } from 'vitest';
import type { AncestorSlot } from './ahnentafel';
import { lineAsTree } from './lineTree';

const slot = (ahnentafel: number, birthYear: number | null, id = `P${ahnentafel}`): AncestorSlot => ({
  ahnentafel,
  person: {
    id, givenName: id, surname: '', birthYear, deathYear: null, birthDate: null,
    deathDate: null, sex: ahnentafel % 2 ? 'F' : 'M', photoId: null, country: null,
  },
});
const grow = (...slots: AncestorSlot[]) => {
  const data = lineAsTree(slots, 2027);
  const who = (id: string) => data.people.find(p => p.id === id)!;
  const threads = data.threads.map(([p, c]) => `${data.people[p]!.id}>${data.people[c]!.id}`).sort();
  return { data, who, threads };
};

describe('lineAsTree', () => {
  it('ties every ancestor to their child, with the person themselves in focus', () => {
    const { data, threads } = grow(slot(1, 1974), slot(2, 1940), slot(3, 1948), slot(6, 1910));
    expect(threads).toEqual(['P2>P1', 'P3>P1', 'P6>P3']);
    expect(data.people[data.focus!]!.id).toBe('P1');
  });

  it('lists people in order of birth, which is what the scene counts on', () => {
    const { data } = grow(slot(1, 1974), slot(2, 1940), slot(3, 1948), slot(6, 1910));
    expect(data.people.map(p => p.year)).toEqual([1910, 1940, 1948, 1974]);
  });

  it('draws an ancestor two lines lead to once, with a limb to each child', () => {
    const { data, threads } = grow(
      slot(1, 1974), slot(2, 1940), slot(3, 1948), slot(4, 1910), slot(6, 1912), slot(8, 1880, 'SAME'), slot(12, 1880, 'SAME'));
    expect(data.people.filter(p => p.id === 'SAME')).toHaveLength(1);
    expect(threads.filter(x => x.startsWith('SAME'))).toEqual(['SAME>P4', 'SAME>P6']);
  });

  it('colours by grandparent and names the four', () => {
    const { data, who } = grow(slot(1, 1974), slot(2, 1940), slot(3, 1948), slot(5, 1912), slot(11, 1880));
    expect(who('P11').branch).toBe('fm');
    expect(who('P2').branch).toBe('ff');
    expect(data.grandparents).toEqual([{ branch: 'fm', name: 'P5' }]);
  });

  it('places somebody without a birth year a generation before their child, and says so', () => {
    const { who } = grow(slot(1, 1974), slot(2, null), slot(4, null));
    expect(who('P2')).toMatchObject({ year: 1944, guessed: true });
    expect(who('P4')).toMatchObject({ year: 1914, guessed: true });
    expect(who('P1').guessed).toBe(false);
  });

  it('does not believe a year after the child or a century before it', () => {
    const { who } = grow(slot(1, 1974), slot(2, 1980), slot(3, 1800));
    expect(who('P2')).toMatchObject({ year: 1944, guessed: true });
    expect(who('P3')).toMatchObject({ year: 1944, guessed: true });
  });

  it('puts a person without a year of their own after their parents', () => {
    expect(grow(slot(1, null), slot(2, 1750), slot(3, 1755)).who('P1')).toMatchObject({ year: 1785, guessed: true });
    expect(grow(slot(1, null)).who('P1')).toMatchObject({ year: 2027, guessed: true });
  });
});
