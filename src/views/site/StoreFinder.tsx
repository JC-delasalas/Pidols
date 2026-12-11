'use client';
import { createContext, useContext, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Button, TextField } from '../../ds';
import { api, type Branch } from '../../services';
import { LIMITS } from '@/lib/limits';

interface S { query: string; results?: Branch[]; searched: boolean; busy: boolean; search(q: string): void }
const Ctx = createContext<S | null>(null);

export function StoreFinderProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Branch[]>();
  const [searched, setSearched] = useState(false);
  const [busy, setBusy] = useState(false);
  const search = (q: string) => {
    setQuery(q); setBusy(true);
    api.catalog.searchBranches(q).then((r) => { setResults(r); setSearched(!!q.trim()); setBusy(false); });
  };
  useEffect(() => { search(''); }, []);
  return <Ctx.Provider value={{ query, results, searched, busy, search }}>{children}</Ctx.Provider>;
}

export function StoreFinder() {
  const s = useContext(Ctx)!;
  const [q, setQ] = useState('');
  const submit = (e: FormEvent) => { e.preventDefault(); s.search(q); };
  return (
    <form role="search" aria-label="Find a branch" onSubmit={submit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
      <div style={{ flex: 1 }}>
        <TextField label="Town or barangay" maxLength={LIMITS.search} placeholder="e.g. Lipa, Batangas" value={q} autoComplete="address-level2"
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQ(e.target.value)} />
      </div>
      <Button type="submit" size="lg" icon="search" loading={s.busy}>Search</Button>
    </form>
  );
}

const town = (b: Branch) => `${b.name.split(' – ')[0]}, ${b.area}`;
const directions = (b: Branch) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Pidol's Bakeshop " + b.name.replace(' – ', ' ') + ' ' + b.area)}`;

export function StoreResults() {
  const s = useContext(Ctx)!;
  const list = s.results || [];
  return (
    <>
      <p className="sr-only" role="status" aria-live="polite">
        {s.busy ? 'Searching…' : s.searched ? `${list.length} ${list.length === 1 ? 'branch' : 'branches'} found for ${s.query}` : ''}
      </p>
      {s.searched && !list.length && !s.busy && (
        <div className="br" style={{ gridColumn: '1 / -1' }}><b className="serif">No Pidol’s in “{s.query}” yet</b><span>Try a nearby town or your province, like “Batangas” or “Cebu”.</span></div>
      )}
      {list.slice(0, 8).map((b) => (
        <div className="br" key={b.id}>
          <b className="serif br-town"><svg className="pin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12z" /><circle cx={12} cy={10} r={2.6} /></svg>{town(b)}</b>
          <span>{b.address || b.name}{b.status === 'pre-opening' ? ' · Opening soon' : ''}</span>
          <a className="tlink" href={directions(b)} target="_blank" rel="noopener noreferrer" style={{ alignSelf: 'flex-start', color: 'var(--red-ink)', fontSize: 15 }}>
            Get directions<span className="sr-only"> to {town(b)} (opens Google Maps in a new tab)</span>
          </a>
        </div>
      ))}
    </>
  );
}
