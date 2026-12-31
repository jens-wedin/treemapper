import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { HistoryDay, HistorySearch } from '../../lib/history';
import HistoryDays, { dayLabel } from '../components/history/HistoryDays';
import HistoryPeople from '../components/history/HistoryPeople';
import { fetchJson } from '../lib/api';
import { formatNumber, t, tf } from '../lib/i18n';
import { useTreeUrl } from '../lib/treeUrl';

export default function HistoryPage() {
  const link = useTreeUrl();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const [typed, setTyped] = useState(q);
  const [days, setDays] = useState<HistoryDay[] | null>(null);
  const [found, setFound] = useState<HistorySearch | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => { document.title = `${t('history.title')} – ${t('appTitle')}`; }, []);

  useEffect(() => {
    // A slow answer to an earlier search must not replace a later one.
    let current = true;
    setTyped(q);
    setFailed(false);
    setFound(null);
    const request = q
      ? fetchJson<HistorySearch>(`/api/history/search?q=${encodeURIComponent(q)}`).then(r => { if (current) setFound(r); })
      : fetchJson<{ days: HistoryDay[] }>('/api/history').then(r => { if (current) setDays(r.days); });
    request.catch(() => { if (current) setFailed(true); });
    return () => { current = false; };
  }, [q]);

  const ready = q ? found : days;
  return (
    <section>
      <Link to={link('/')} className="text-sm text-primary underline-offset-2 hover:underline">{t('history.back')}</Link>
      <h1 className="mt-2 text-3xl font-bold">{t('history.title')}</h1>
      <p className="mt-1 text-muted-foreground">{t('history.lead')}</p>

      <form
        role="search" className="mt-6 flex max-w-xl gap-2"
        onSubmit={e => { e.preventDefault(); setParams(typed.trim() ? { q: typed.trim() } : {}); }}
      >
        <div className="flex-1">
          <label htmlFor="history-search" className="block text-sm font-medium">{t('history.search')}</label>
          <Input id="history-search" type="search" value={typed} onChange={e => setTyped(e.target.value)} className="mt-1" />
        </div>
        <Button type="submit" className="self-end">{t('search.button')}</Button>
      </form>

      <p role="status" className="mt-4 text-sm">
        {failed ? t('common.error')
          : !ready ? t('common.loading')
            : q && found ? (found.days.length ? tf('history.searchHits', { n: formatNumber(found.days.length) }) : t('history.noHits'))
              : days?.length === 0 ? t('history.empty') : ''}
      </p>

      {q ? found && (
        <>
          {found.truncated && <p className="mt-1 text-sm">{tf('history.truncated', { n: 100 })}</p>}
          {found.days.map(day => (
            <section key={day.date} className="mt-6">
              <h2 className="font-semibold"><time dateTime={day.date}>{dayLabel(day.date)}</time></h2>
              <HistoryPeople people={day.people} />
            </section>
          ))}
        </>
      ) : days && <HistoryDays days={days} heading="h2" />}
    </section>
  );
}
