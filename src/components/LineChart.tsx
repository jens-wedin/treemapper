import { useCallback, useEffect, useMemo, useState } from 'react';
import type { TreeData } from '../../lib/tree';
import { t, displayName, lifespan, yearLimit } from '../lib/i18n';
import { BRANCH_COLORS, branchOf, flattenAncestors } from '../lib/ahnentafel';
import { layoutLine, lineDownFrom, LINE_H, LINE_W, LINE_W_NAMES, type LineNode } from '../lib/lineLayout';
import { computeStart, useChartViewport } from '../lib/useChartViewport';
import { useIssueMarkPreference, useYearsPreference } from '../lib/chartPreferences';
import { useIssueMarks } from '../lib/issueMarks';
import { cardLabel } from './PersonCard';
import IssueBadge from './IssueBadge';
import ChartZoom from './ChartZoom';

const PAD = 10;
/** Average width of a character at each text size, for cutting long names. */
const NAME_CHAR = 7.6;
const YEARS_CHAR = 6.2;

const cut = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;

/** What sits at the right end of a card: "×2  1789–1861". */
const rightText = (node: LineNode, showYears: boolean): string => [
  node.places > 1 ? `×${node.places}` : '',
  showYears ? lifespan(node.person.birthYear, node.person.deathYear, yearLimit(node.person.deathYearDate)) : '',
].filter(Boolean).join('  ');

/** Every known father and mother of the focus person, as far back as they go. */
export default function LineChart({ data, onSelect, selectedId }: {
  data: TreeData;
  onSelect: (personId: string) => void;
  selectedId: string | null;
}) {
  const [showYears] = useYearsPreference();
  const width = showYears ? LINE_W : LINE_W_NAMES;
  const slots = useMemo(() => flattenAncestors(data.ancestors, Infinity), [data]);
  const layout = useMemo(() => layoutLine(slots, width), [slots, width]);
  const viewport = useChartViewport(layout.bounds, computeStart);
  const [showIssues] = useIssueMarkPreference();
  const issueMarks = useIssueMarks(showIssues);
  const [activeKey, setActiveKey] = useState('a1');
  const byKey = useMemo(() => new Map(layout.nodes.map(n => [n.key, n])), [layout]);

  const { ensureVisible } = viewport;
  const bringIntoView = useCallback((node: LineNode) => {
    // Both ends of the card, so the whole of it comes into view.
    ensureVisible(node.x + width / 2, node.y);
    ensureVisible(node.x - width / 2, node.y);
  }, [ensureVisible, width]);

  // Whose way back is drawn: the person in the panel if they are in the chart,
  // also when picked from inside the panel, or else wherever the keyboard is.
  const active = byKey.get(activeKey);
  const chosen = active?.person.id === selectedId
    ? active
    : layout.nodes.find(n => n.person.id === selectedId);
  const wayEnd = chosen ?? active;
  const isChosen = chosen !== undefined;

  // The person panel takes a third of the width as it opens, and may have been
  // opened from a card in just that third. `ensureVisible` is new for each size.
  useEffect(() => {
    if (chosen) bringIntoView(chosen);
    // Only a selection or a new width may move the chart, not the arrow keys.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, bringIntoView]);

  function moveFocus(key: string | undefined) {
    const target = key ? byKey.get(key) : undefined;
    if (!target) return;
    setActiveKey(target.key);
    // The browser's own scroll to a focused element would fight the pan.
    viewport.svgRef.current?.querySelector<SVGGElement>(`[data-node-key="${target.key}"]`)
      ?.focus({ preventScroll: true });
    bringIntoView(target);
  }

  function onKeyDown(e: React.KeyboardEvent, node: LineNode) {
    const nav = layout.nav[node.key] ?? {};
    const actions: Record<string, () => void> = {
      ArrowUp: () => moveFocus(nav.up),
      ArrowDown: () => moveFocus(nav.down),
      ArrowLeft: () => moveFocus(nav.left),
      ArrowRight: () => moveFocus(nav.right),
      Enter: () => onSelect(node.person.id),
      ' ': () => onSelect(node.person.id),
    };
    const action = actions[e.key];
    if (!action) return;
    e.preventDefault();
    action();
  }

  /** From the active person back to the start, to show how they are related. */
  const way = new Set(lineDownFrom(wayEnd?.ahnentafel ?? 1));
  const { x: panX, k } = viewport.view;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <p id="chart-instructions" className="sr-only">{t('tree.instructionsLine')}</p>
      <div ref={viewport.wrapRef} className="chart-canvas relative min-h-[320px] w-full flex-1 overflow-hidden rounded-lg border">
        <svg
          ref={viewport.svgRef}
          role="group"
          aria-label={t('tree.lineLabel')}
          aria-describedby="chart-instructions"
          className="cursor-grab touch-none active:cursor-grabbing"
          {...viewport.svgProps}
        >
          <g transform={viewport.transform} className={viewport.transformClass}>
            {layout.links.filter(l => !way.has(l.parent)).map(l => (
              <path
                key={l.parent}
                aria-hidden
                d={l.path}
                className="fill-none"
                style={{ stroke: BRANCH_COLORS[branchOf(l.parent)].stroke }}
                strokeWidth={1.25}
              />
            ))}
            {/* The way back to the start, on top of the rest. One group carries the
                pulse, keyed by its end, so every piece of it beats together. */}
            <g key={wayEnd?.key} data-way aria-hidden className={`chart-way ${isChosen ? 'chart-way-chosen' : ''}`}>
              {layout.links.filter(l => way.has(l.parent)).map(l => (
                <path key={l.parent} data-on-path d={l.path} vectorEffect="non-scaling-stroke" />
              ))}
            </g>
            {layout.nodes.map(n => {
              const colors = BRANCH_COLORS[n.branch];
              const active = n.key === activeKey;
              const selected = n === chosen;
              // The same person elsewhere: a hint on the ×3, not a second highlight,
              // which reads as if somebody else had been picked as well.
              const alsoHere = !selected && n.person.id === selectedId;
              const issue = issueMarks[n.person.id];
              const right = rightText(n, showYears);
              const nameEnd = (right ? right.length * YEARS_CHAR + 6 : 0) + PAD * 2 + (issue ? 18 : 0);
              const repeated = n.places > 1 ? t('tree.linePlaces').replace('{n}', String(n.places)) : '';
              const label = [cardLabel(n.person, issue), repeated].filter(Boolean).join('. ');
              return (
                <g
                  key={n.key}
                  data-tree-node={n.person.id}
                  data-node-key={n.key}
                  data-chosen={selected || undefined}
                  tabIndex={active ? 0 : -1}
                  role="button"
                  aria-label={label}
                  transform={`translate(${n.x - width / 2} ${n.y - LINE_H / 2})`}
                  className="chart-node chart-card cursor-pointer outline-none"
                  onClick={() => onSelect(n.person.id)}
                  onFocus={() => setActiveKey(n.key)}
                  onKeyDown={e => onKeyDown(e, n)}
                >
                  <title>{label}</title>
                  <rect
                    width={width}
                    height={LINE_H}
                    rx={5}
                    strokeWidth={active || selected ? 2.5 : 1}
                    style={{
                      fill: selected ? 'var(--card-fill-selected)' : colors.fill,
                      stroke: active ? 'var(--card-stroke-active)' : selected ? 'var(--card-stroke-selected)' : colors.stroke,
                    }}
                  />
                  <text x={PAD} y={LINE_H / 2 + 4.5} fontSize={13} fontWeight={n.key === 'a1' ? 700 : 500} className="fill-foreground">
                    {cut(displayName(n.person), Math.floor((width - nameEnd) / NAME_CHAR))}
                  </text>
                  <text x={width - PAD - (issue ? 18 : 0)} y={LINE_H / 2 + 4} textAnchor="end" fontSize={11.5} className="fill-foreground/80 tabular-nums">
                    {n.places > 1 && (
                      <tspan style={alsoHere ? { fill: 'var(--card-stroke-active)', fontWeight: 700 } : undefined}>
                        {`×${n.places}`}
                      </tspan>
                    )}
                    {n.places > 1 ? right.slice(`×${n.places}`.length) : right}
                  </text>
                  {issue && <IssueBadge mark={issue} cx={width - 13} cy={LINE_H / 2} />}
                </g>
              );
            })}
          </g>
        </svg>

        {/* Headings follow the columns sideways but stay put at the top, or
            three screens down nobody could tell which generation it is. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-7 overflow-hidden border-b bg-background text-xs text-muted-foreground">
          {layout.generations.map(g => (
            <span
              key={g.generation}
              className="absolute top-1.5 -translate-x-1/2 whitespace-nowrap"
              style={{ left: g.x * k + panX }}
            >
              {k > 0.35 ? t('tree.lineGeneration').replace('{n}', String(g.generation)) : g.generation}
            </span>
          ))}
        </div>
        <ChartZoom
          zoomPercent={viewport.zoomPercent}
          onZoom={factor => viewport.zoomBy(factor, byKey.get(activeKey))}
          onReset={viewport.reset}
        />
      </div>
    </div>
  );
}
