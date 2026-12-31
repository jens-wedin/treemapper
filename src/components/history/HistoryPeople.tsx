import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Button } from '@/components/ui/button';
import type { HistoryPerson } from '../../../lib/history';
import { formatNumber, t, tf } from '../../lib/i18n';
import { logLine } from '../../lib/logText';
import { useTreeUrl } from '../../lib/treeUrl';

/** A busy day has four hundred people on it; this many are shown at first. */
const FIRST = 50;

/** The people a day's work was about, each with what changed. */
export default function HistoryPeople({ people }: { people: HistoryPerson[] }) {
  const link = useTreeUrl();
  const [all, setAll] = useState(false);
  const next = useRef<HTMLLIElement>(null);

  // The button that was pressed is gone, so focus goes to the first new name.
  useEffect(() => {
    if (all) next.current?.focus();
  }, [all]);

  return (
    <>
      <ul className="mt-3 divide-y">
        {(all ? people : people.slice(0, FIRST)).map((person, i) => (
          <li key={person.id} ref={i === FIRST ? next : undefined} tabIndex={i === FIRST ? -1 : undefined} className="py-3">
            {person.exists ? (
              <Link to={link(`/person/${person.id}`)} className="font-medium text-primary underline-offset-2 hover:underline">
                {person.name}
              </Link>
            ) : (
              <span className="font-medium">
                {person.name} <span className="font-normal text-muted-foreground">({t('history.removed')})</span>
              </span>
            )}
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
              {person.entries.map((entry, n) => <li key={n} className="break-words">{logLine(entry)}</li>)}
            </ul>
          </li>
        ))}
      </ul>
      {!all && people.length > FIRST && (
        <Button variant="outline" size="sm" className="mt-2" onClick={() => setAll(true)}>
          {tf('history.showAll', { n: formatNumber(people.length) })}
        </Button>
      )}
    </>
  );
}
