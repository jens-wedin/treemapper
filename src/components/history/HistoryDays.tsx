import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import type { HistoryDay, HistoryPerson } from '../../../lib/history';
import { fetchJson } from '../../lib/api';
import { formatNumber, t, tf, uiLocale } from '../../lib/i18n';
import HistoryPeople from './HistoryPeople';

const KINDS = ['added', 'merged', 'sources', 'pictures', 'facts', 'other', 'bulk'] as const;

/** Midnight where the reader is; a bare `2026-12-31` would be read as UTC. */
export const dayLabel = (date: string): string =>
  new Date(`${date}T00:00:00`).toLocaleDateString(uiLocale(), { dateStyle: 'long' });

function Day({ day, heading: Heading }: { day: HistoryDay; heading: 'h2' | 'h3' }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [people, setPeople] = useState<HistoryPerson[] | null>(null);
  const [failed, setFailed] = useState(false);

  // Fetched when opened: a year of these would be megabytes nobody asked for.
  const toggle = () => {
    setOpen(!open);
    if (open || people) return;
    setFailed(false);
    fetchJson<{ people: HistoryPerson[] }>(`/api/history/${day.date}`)
      .then(r => setPeople(r.people))
      .catch(() => setFailed(true));
  };

  return (
    <li className="py-4">
      <Heading id={`${id}-day`} className="font-semibold">
        <time dateTime={day.date}>{dayLabel(day.date)}</time>
      </Heading>
      <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {KINDS.filter(kind => day[kind] > 0).map(kind => (
          <li key={kind} className={kind === 'bulk' ? 'text-muted-foreground' : undefined}>
            {tf(`history.${kind}.${day[kind] === 1 ? 'one' : 'many'}`, { n: formatNumber(day[kind]) })}
          </li>
        ))}
      </ul>
      {day.people > 0 && (
        <Button
          variant="outline" size="sm" className="mt-2" onClick={toggle}
          aria-expanded={open} aria-controls={`${id}-people`} aria-describedby={`${id}-day`}
        >
          {open ? t('history.hidePeople') : tf('history.showPeople', { n: formatNumber(day.people) })}
        </Button>
      )}
      <div id={`${id}-people`} hidden={!open}>
        {open && (people
          ? <HistoryPeople people={people} />
          : <p role="status" className="mt-3 text-sm">{t(failed ? 'common.error' : 'common.loading')}</p>)}
      </div>
    </li>
  );
}

/** What has been done, one summary per day, newest first. */
export default function HistoryDays({ days, heading }: { days: HistoryDay[]; heading: 'h2' | 'h3' }) {
  return (
    <ol className="divide-y">
      {days.map(day => <Day key={day.date} day={day} heading={heading} />)}
    </ol>
  );
}
