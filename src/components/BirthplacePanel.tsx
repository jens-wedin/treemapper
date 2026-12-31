import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import type { BirthplaceData, BornPerson } from '../../lib/birthplaces';
import type { Branch } from '../lib/ahnentafel';
import { displayName, formatNumber, t } from '../lib/i18n';
import { branchFill, branchSlices, placeKey } from '../lib/mapView';
import { useTreeUrl } from '../lib/treeUrl';

/** Enough to see the pattern; the rest are one press away. */
const FIRST = 25;

type BranchName = (branch: Branch | null) => string;

const Swatch = ({ branch }: { branch: Branch | null }) => (
  <span aria-hidden="true" className="map-swatch mt-1 size-3 shrink-0 rounded-full" style={{ background: branchFill(branch) }} />
);

/** What the colours stand for, counted for whoever is being shown. */
function Legend({ people, nameOf }: { people: BornPerson[]; nameOf: BranchName }) {
  return (
    <ul aria-label={t('tree.mapColours')} className="my-3 space-y-1 text-sm">
      {branchSlices(people).map(s => (
        <li key={s.branch} className="flex items-start gap-2">
          <Swatch branch={s.branch} />
          <span className="flex-1">{nameOf(s.branch)}</span>
          <span className="tabular-nums text-muted-foreground">{formatNumber(s.count)}</span>
        </li>
      ))}
    </ul>
  );
}

function People({ people, nameOf }: { people: BornPerson[]; nameOf: BranchName }) {
  const link = useTreeUrl();
  return (
    <ul className="mt-1 space-y-1 text-sm">
      {people.map(p => (
        <li key={p.id} className="flex items-start gap-2">
          <Swatch branch={p.branch} />
          <span className="flex-1">
            <Link to={link(`/person/${p.id}`)} className="underline underline-offset-2 hover:no-underline">{displayName(p)}</Link>
            <span className="sr-only">, {nameOf(p.branch)}</span>
          </span>
          {p.birthYear !== null && <span className="tabular-nums text-muted-foreground">{p.birthYear}</span>}
        </li>
      ))}
    </ul>
  );
}

function Fold({ title, people, open, nameOf }: { title: string; people: BornPerson[]; open?: boolean; nameOf: BranchName }) {
  // Closed ones are not rendered: a parish can hold two hundred links.
  const [isOpen, setIsOpen] = useState(open ?? false);
  return (
    <details open={isOpen} onToggle={e => setIsOpen(e.currentTarget.open)} className="border-t py-2">
      <summary className="cursor-pointer text-sm font-medium">
        {title} <span className="font-normal tabular-nums text-muted-foreground">{formatNumber(people.length)}</span>
      </summary>
      {isOpen && <People people={people} nameOf={nameOf} />}
    </details>
  );
}

/** Beside the map: who was born at the chosen dot, or else every place as a list. */
export default function BirthplacePanel({ data, selected, lineName, onlyLine, onOnlyLine, onShow, onClear }: {
  data: BirthplaceData;
  selected: ReadonlySet<string> | null;
  lineName: string;
  onlyLine: boolean;
  onOnlyLine: (next: boolean) => void;
  onShow: (key: string) => void;
  onClear: () => void;
}) {
  const [showAll, setShowAll] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const chosen = selected ? data.places.filter(p => selected.has(placeKey(p))) : [];
  const count = (list: { people: unknown[] }[]) => list.reduce((n, p) => n + p.people.length, 0);
  const nameOf: BranchName = branch => {
    if (branch === null) return t('tree.mapOther');
    const grandparent = data.grandparents.find(g => g.branch === branch);
    return grandparent ? t('tree.mapThrough').replace('{name}', displayName(grandparent)) : t('tree.mapShared');
  };
  const selectionKey = chosen.map(placeKey).join(' ');

  // As in the person panel: whoever opened it by keyboard is taken to it.
  useEffect(() => {
    if (selectionKey) headingRef.current?.focus({ preventScroll: true });
  }, [selectionKey]);

  return (
    <aside
      aria-label={t('tree.mapPanel')}
      className="flex max-h-[45vh] w-full shrink-0 flex-col overflow-y-auto rounded-lg border bg-background p-4 md:max-h-none md:w-[340px]"
    >
      {chosen.length > 0 ? (
        <>
          <div className="flex items-start justify-between gap-2">
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold outline-none">
              {chosen.length > 1
                ? t('tree.mapNearby').replace('{name}', chosen[0]!.name).replace('{more}', formatNumber(chosen.length - 1))
                : chosen[0]!.name}
            </h2>
            <Button variant="outline" size="sm" aria-label={t('common.close')} onClick={onClear}>✕</Button>
          </div>
          <p className="mb-2 text-sm text-muted-foreground">
            {t('tree.mapBornHere').replace('{people}', formatNumber(count(chosen)))}
          </p>
          <Legend people={chosen.flatMap(p => p.people)} nameOf={nameOf} />
          {chosen.length === 1
            ? <People people={chosen[0]!.people} nameOf={nameOf} />
            : chosen.map((p, i) => <Fold key={placeKey(p)} title={p.name} people={p.people} open={i === 0} nameOf={nameOf} />)}
        </>
      ) : (
        <>
          <h2 className="text-lg font-semibold">{t('tree.mapPanel')}</h2>
          <p className="text-sm text-muted-foreground">
            {t('tree.mapSummary')
              .replace('{people}', formatNumber(count(data.places)))
              .replace('{places}', formatNumber(data.places.length))}
          </p>
          <div className="my-3 flex items-start gap-2 text-sm">
            <input
              id="map-only-line"
              type="checkbox"
              checked={onlyLine}
              onChange={e => onOnlyLine(e.target.checked)}
              className="mt-0.5 size-4"
            />
            <label htmlFor="map-only-line">{t('tree.mapOnlyLine').replace('{name}', lineName)}</label>
          </div>
          <Legend people={data.places.flatMap(p => p.people)} nameOf={nameOf} />
          <ol className="text-sm">
            {data.places.slice(0, showAll ? undefined : FIRST).map(p => (
              <li key={placeKey(p)}>
                <button
                  type="button"
                  onClick={() => onShow(placeKey(p))}
                  className="flex w-full justify-between gap-2 rounded px-1 py-1 text-left hover:bg-muted"
                >
                  <span>{p.name}</span>
                  <span className="tabular-nums text-muted-foreground">{formatNumber(p.people.length)}</span>
                </button>
              </li>
            ))}
          </ol>
          {!showAll && data.places.length > FIRST && (
            <Button variant="outline" size="sm" className="mt-2 self-start" onClick={() => setShowAll(true)}>
              {t('tree.mapShowAll').replace('{places}', formatNumber(data.places.length))}
            </Button>
          )}
          {(data.unplaced.length > 0 || data.withoutPlace > 0) && (
            <section className="mt-5">
              <h3 className="font-semibold">{t('tree.mapNotShown')}</h3>
              {data.withoutPlace > 0 && (
                <p className="mb-2 text-sm text-muted-foreground">
                  {t('tree.mapWithoutPlace').replace('{people}', formatNumber(data.withoutPlace))}
                </p>
              )}
              {(['vague', 'ambiguous', 'unknown'] as const).map(reason => {
                const list = data.unplaced.filter(u => u.reason === reason);
                return list.length > 0 && (
                  <details key={reason} className="border-t py-2">
                    <summary className="cursor-pointer text-sm">
                      {t(`tree.map_${reason}`)}{' '}
                      <span className="tabular-nums text-muted-foreground">{formatNumber(count(list))}</span>
                    </summary>
                    <div className="pl-3">
                      {list.map(u => <Fold key={u.place} title={u.place} people={u.people} nameOf={nameOf} />)}
                    </div>
                  </details>
                );
              })}
            </section>
          )}
        </>
      )}
    </aside>
  );
}
