import { branchOf, generationOf, type AncestorSlot, type Branch } from './ahnentafel';
import type { ChartBounds } from './useChartViewport';
import type { NavMap } from './treeLayout';
import type { TreePerson } from '../../lib/tree';

export const LINE_W = 264;
/** Without the years a name needs less, and more generations fit the screen. */
export const LINE_W_NAMES = 204;
export const LINE_H = 24;
/** Room between two columns for the lines to spread out in. */
const LINE_GAP = 76;
/** From a father to the mother under him. */
export const LINE_ROW = LINE_H + 4;
/** From one couple to the next in the same column. */
const COUPLE_ROW = LINE_ROW + 10;
/** Clear space above the first row, for the generation headings. */
const HEADING_SPACE = 48;

export interface LineNode {
  key: string;
  ahnentafel: number;
  person: TreePerson;
  /** Centre of the card. */
  x: number;
  y: number;
  branch: Branch;
  /** How many places in the chart this same person holds. */
  places: number;
}
export interface LineLink { child: number; parent: number; path: string }
export interface LineLayout {
  nodes: LineNode[];
  links: LineLink[];
  generations: { generation: number; x: number }[];
  nav: NavMap;
  bounds: ChartBounds;
}

/** The slots from an ancestor down to the person the chart starts from. */
export function lineDownFrom(ahnentafel: number): number[] {
  const line: number[] = [];
  for (let n = ahnentafel; n >= 1; n = Math.floor(n / 2)) line.push(n);
  return line;
}

/**
 * Every ancestor in one chart: a column per generation, a line per person.
 *
 * Each column is packed on its own. A couple starts on their child's row, or as
 * soon after it as the column has room, with the mother right under the father.
 * Reserving rows for whole branches, as the pedigree does, would put a mother
 * thousands of pixels from her child once there are sixteen generations to make
 * room for. The order within a column never changes, so the lines cannot cross.
 */
export function layoutLine(slots: AncestorSlot[], width = LINE_W): LineLayout {
  const columnStep = width + LINE_GAP;
  const places = new Map<string, number>();
  for (const s of slots) places.set(s.person.id, (places.get(s.person.id) ?? 0) + 1);

  const nodeOf = new Map<number, LineNode>();
  const columns = new Map<number, LineNode[]>();
  // Ahnentafel order is column by column, and top to bottom within each.
  for (const s of [...slots].sort((a, b) => a.ahnentafel - b.ahnentafel)) {
    const generation = generationOf(s.ahnentafel);
    const column = columns.get(generation) ?? [];
    columns.set(generation, column);
    const child = nodeOf.get(Math.floor(s.ahnentafel / 2));
    const above = column.at(-1);
    const isSecondParent = above !== undefined && above.ahnentafel === s.ahnentafel - 1 && s.ahnentafel % 2 === 1;
    const free = above ? above.y + (isSecondParent ? LINE_ROW : COUPLE_ROW) : 0;
    const node: LineNode = {
      key: `a${s.ahnentafel}`,
      ahnentafel: s.ahnentafel,
      person: s.person,
      x: generation * columnStep,
      y: Math.max(free, child?.y ?? 0),
      branch: branchOf(s.ahnentafel),
      places: places.get(s.person.id)!,
    };
    column.push(node);
    nodeOf.set(s.ahnentafel, node);
  }
  const nodes = [...nodeOf.values()];

  const links: LineLink[] = [];
  const nav: NavMap = {};
  for (const node of nodes) {
    const parents = [node.ahnentafel * 2, node.ahnentafel * 2 + 1].flatMap(n => nodeOf.get(n) ?? []);
    const from = node.x + width / 2;
    const bend = from + LINE_GAP / 2;
    for (const parent of parents) {
      links.push({
        child: node.ahnentafel,
        parent: parent.ahnentafel,
        path: `M ${from} ${node.y} C ${bend} ${node.y} ${bend} ${parent.y} ${from + LINE_GAP} ${parent.y}`,
      });
    }
    nav[node.key] = { right: parents[0]?.key, left: nodeOf.get(Math.floor(node.ahnentafel / 2))?.key };
  }
  for (const column of columns.values()) {
    column.forEach((node, i) => {
      nav[node.key]!.up = column[i - 1]?.key;
      nav[node.key]!.down = column[i + 1]?.key;
    });
  }

  const generations = [...columns.keys()].map(generation => ({ generation, x: generation * columnStep }));
  return {
    nodes,
    links,
    generations,
    nav,
    bounds: {
      minX: -width / 2 - 20,
      maxX: (generations.at(-1)?.x ?? 0) + width / 2 + 20,
      minY: -LINE_H / 2 - HEADING_SPACE,
      maxY: Math.max(0, ...nodes.map(n => n.y)) + LINE_H / 2 + 20,
    },
  };
}
