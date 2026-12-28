import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { PersonListItem } from '../../lib/queries';
import { t, displayName, plural, limitedYear, yearLimit } from '../lib/i18n';
import { fetchJson } from '../lib/api';
import { useTreeUrl } from '../lib/treeUrl';
import NewPersonDialog from '../components/edit/NewPersonDialog';

const PAGE_SIZE = 50;
interface SearchResult { items: PersonListItem[]; total: number }

export default function PersonList() {
  const link = useTreeUrl();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const born = params.get('born') ?? '';
  const place = params.get('place') ?? '';
  const offset = Math.max(0, Number(params.get('offset') ?? 0) || 0);

  const [form, setForm] = useState({ q, born, place });
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => { setForm({ q, born, place }); }, [q, born, place]);

  useEffect(() => {
    document.title = `${t('nav.persons')} – ${t('appTitle')}`;
    const url = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
    if (q) url.set('q', q);
    if (born) url.set('birthYear', born);
    if (place) url.set('place', place);
    setResult(null);
    setError(false);
    fetchJson<SearchResult>(`/api/persons?${url}`).then(setResult).catch(() => setError(true));
  }, [q, born, place, offset]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const next = new URLSearchParams();
    if (form.q) next.set('q', form.q);
    if (form.born) next.set('born', form.born);
    if (form.place) next.set('place', form.place);
    setParams(next);
  }

  function page(dir: 1 | -1) {
    const next = new URLSearchParams(params);
    next.set('offset', String(Math.max(0, offset + dir * PAGE_SIZE)));
    setParams(next);
  }

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold">{t('nav.persons')}</h1>
        {/* The only way into an empty tree, and the way to record someone
            whose place in the family is not known yet. */}
        <NewPersonDialog />
      </div>
      <form onSubmit={submit} className="mt-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="search-name" className="block text-sm font-medium">{t('search.name')}</label>
          <Input id="search-name" value={form.q} onChange={e => setForm({ ...form, q: e.target.value })} className="mt-1 w-64" />
        </div>
        <div>
          <label htmlFor="search-birth-year" className="block text-sm font-medium">{t('search.birthYear')}</label>
          <Input id="search-birth-year" inputMode="numeric" value={form.born} onChange={e => setForm({ ...form, born: e.target.value })} className="mt-1 w-28" />
        </div>
        <div>
          <label htmlFor="search-place" className="block text-sm font-medium">{t('search.place')}</label>
          <Input id="search-place" value={form.place} onChange={e => setForm({ ...form, place: e.target.value })} className="mt-1 w-56" />
        </div>
        <Button type="submit">{t('search.button')}</Button>
      </form>

      <p aria-live="polite" className="mt-4 text-sm text-muted-foreground">
        {error ? t('common.error') : result ? plural(result.total, 'search.hitOne', 'search.hitMany') : t('common.loading')}
      </p>

      {result && result.items.length > 0 && (
        <table className="mt-2 w-full border-collapse text-left">
          <thead>
            <tr className="border-b">
              <th scope="col" className="py-2 pr-4">{t('person.name')}</th>
              <th scope="col" className="py-2 pr-4">{t('person.born')}</th>
              <th scope="col" className="py-2 pr-4">{t('person.died')}</th>
              <th scope="col" className="py-2 pr-4">{t('person.birthPlace')}</th>
              <th scope="col" className="py-2">{t('nav.tree')}</th>
            </tr>
          </thead>
          <tbody>
            {result.items.map(p => (
              <tr key={p.id} className="border-b">
                <td className="py-2 pr-4">
                  <Link to={link(`/person/${p.id}`)} className="text-primary underline-offset-2 hover:underline">
                    {displayName(p)}
                  </Link>
                </td>
                <td className="py-2 pr-4">{p.birthYear ?? '–'}</td>
                <td className="py-2 pr-4">{p.deathYear == null ? '–' : limitedYear(p.deathYear, yearLimit(p.deathYearDate))}</td>
                <td className="py-2 pr-4">{p.birthPlace ?? '–'}</td>
                {/* two people can share a name and dates — the tree is often
                    the quickest way to tell which one you are looking at */}
                <td className="py-2">
                  <Link to={link(`/tree/${p.id}`)} className="text-primary underline-offset-2 hover:underline">
                    {t('tree.showInTree')}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {result && result.total > PAGE_SIZE && (
        <div className="mt-4 flex gap-2">
          <Button variant="outline" disabled={offset === 0} onClick={() => page(-1)}>{t('search.prev')}</Button>
          <Button variant="outline" disabled={offset + PAGE_SIZE >= result.total} onClick={() => page(1)}>{t('search.next')}</Button>
        </div>
      )}
    </section>
  );
}
