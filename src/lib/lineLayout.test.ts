import { describe, it, expect } from 'vitest';
import type { AncestorSlot } from './ahnentafel';
import { layoutLine, lineDownFrom, LINE_ROW, LINE_W } from './lineLayout';

const slot = (ahnentafel: number, id = `P${ahnentafel}`): AncestorSlot => ({
  ahnentafel,
  person: {
    id, givenName: id, surname: '', birthYear: null, deathYear: null, birthDate: null,
    deathDate: null, sex: ahnentafel % 2 ? 'F' : 'M', photoId: null, country: null,
  },
});
const at = (slots: AncestorSlot[]) => {
  const layout = layoutLine(slots);
  return { layout, row: (n: number) => layout.nodes.find(x => x.ahnentafel === n)!.y / LINE_ROW };
};

describe('layoutLine', () => {
  it('puts the mother directly under the father, whatever hangs above either', () => {
    const { layout } = at([1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => slot(n)));
    const y = (n: number) => layout.nodes.find(x => x.ahnentafel === n)!.y;
    for (const father of [2, 4, 6, 8]) expect(y(father + 1) - y(father)).toBe(LINE_ROW);
  });

  it('keeps the unbroken father line on the first row', () => {
    const { row } = at([1, 2, 3, 4, 5, 8].map(n => slot(n)));
    expect([1, 2, 4, 8].map(row)).toEqual([0, 0, 0, 0]);
  });

  it('starts a person\'s parents on the person\'s own row when the column is free there', () => {
    const { row } = at([1, 2, 3, 6, 7].map(n => slot(n)));
    expect([row(3), row(6), row(7)]).toEqual([1, 1, 2]);
  });

  it('keeps a lone mother on her child\'s row', () => {
    const { row } = at([1, 3, 7].map(n => slot(n)));
    expect([row(3), row(7)]).toEqual([0, 0]);
  });

  it('leaves a full row between any two people, and more between couples', () => {
    const { layout } = at(Array.from({ length: 31 }, (_, i) => slot(i + 1)));
    const oldest = layout.nodes.filter(n => n.ahnentafel >= 16).map(n => n.y);
    const steps = oldest.slice(1).map((y, i) => y - oldest[i]!);
    expect(steps.every((step, i) => (i % 2 ? step > LINE_ROW : step === LINE_ROW))).toBe(true);
  });

  it('moves the columns closer together when the cards are narrower', () => {
    const slots = [1, 2, 4].map(n => slot(n));
    const step = (width?: number) => layoutLine(slots, width).generations[1]!.x;
    expect(step() - step(LINE_W - 80)).toBe(80);
  });

  it('follows a person down to the start of the line', () => {
    expect(lineDownFrom(13)).toEqual([13, 6, 3, 1]);
  });

  it('puts each generation in a column of its own', () => {
    const { layout } = at([1, 2, 3, 6].map(n => slot(n)));
    expect(layout.generations.map(g => g.generation)).toEqual([0, 1, 2]);
    expect(layout.nodes.find(n => n.ahnentafel === 6)!.x).toBe(layout.generations[2]!.x);
  });

  it('moves right to the father, left to the child, and down to the next row', () => {
    const { layout } = at([1, 2, 3, 6, 7].map(n => slot(n)));
    expect(layout.nav.a1).toMatchObject({ right: 'a2' });
    expect(layout.nav.a3).toMatchObject({ right: 'a6', left: 'a1', up: 'a2' });
    expect(layout.nav.a6!.down).toBe('a7');
  });

  it('counts how many places a repeated ancestor holds', () => {
    const { layout } = at([slot(1), slot(2), slot(3), slot(4, 'X'), slot(6, 'X')]);
    expect(layout.nodes.filter(n => n.person.id === 'X').map(n => n.places)).toEqual([2, 2]);
    expect(layout.nodes[0]!.places).toBe(1);
  });
});
