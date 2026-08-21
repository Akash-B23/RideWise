import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHistory } from '../services/history';

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatPreference(preference) {
  return String(preference || '')
    .replace('_', ' ')
    .replace(/^\w/, (char) => char.toUpperCase());
}

function formatProvider(name = '') {
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : '—';
}

export function History() {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError('');

      try {
        const response = await getHistory({ sort });
        if (!cancelled) {
          setSearches(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load search history.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadHistory();

    return () => {
      cancelled = true;
    };
  }, [sort]);

  const empty = useMemo(() => !loading && !error && searches.length === 0, [loading, error, searches]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="landing-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Search history
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">Past Chennai searches — reopen the stored recommendation.</p>
        </div>
        <label className="text-sm font-semibold text-slate-600">
          Sort
          <select
            className="ml-2 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm font-semibold text-slate-900"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="provider">Provider</option>
          </select>
        </label>
      </div>

      {loading && (
        <p className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          Loading history...
        </p>
      )}

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {empty && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center">
          <p className="text-sm text-slate-600">No searches yet.</p>
          <Link
            to="/search"
            className="mt-3 inline-flex min-h-10 items-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300"
          >
            Search rides
          </Link>
        </div>
      )}

      {!loading && !error && searches.length > 0 && (
        <ul className="space-y-2.5">
          {searches.map((search) => (
            <li key={search.id}>
              <Link
                to={`/recommendation/${search.id}`}
                className="block rounded-xl border border-slate-200 bg-white px-4 py-3.5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      {search.pickup}
                      <span className="px-1 text-amber-500" aria-hidden="true">
                        →
                      </span>
                      {search.destination}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatDate(search.created_at)} · {formatProvider(search.selected_provider)}{' '}
                      {search.selected_vehicle || ''}
                      {search.fare != null ? ` · ₹${Number(search.fare).toFixed(0)}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800">
                    {formatPreference(search.preference)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
