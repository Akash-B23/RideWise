import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getHistory } from '../services/history';

function formatDate(value) {
  return new Date(value).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

function formatPreference(preference) {
  return preference.charAt(0).toUpperCase() + preference.slice(1);
}

export function History() {
  const [searches, setSearches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadHistory() {
      setLoading(true);
      setError('');

      try {
        const response = await getHistory();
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
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Search history</h1>
        <p className="mt-2 text-slate-600">
          Your past ride searches. Open any entry to see the recommendation again.
        </p>
      </div>

      {loading && (
        <p className="rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          Loading history...
        </p>
      )}

      {error && (
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      {!loading && !error && searches.length === 0 && (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-slate-600">No searches yet.</p>
          <Link
            to="/search"
            className="mt-4 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Search rides
          </Link>
        </div>
      )}

      {!loading && !error && searches.length > 0 && (
        <ul className="space-y-4">
          {searches.map((search) => (
            <li key={search.id}>
              <Link
                to={`/recommendation/${search.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-semibold text-slate-900">
                      {search.pickup} → {search.destination}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {formatDate(search.created_at)}
                    </p>
                  </div>
                  <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                    {formatPreference(search.preference)}
                  </span>
                </div>
                <p className="mt-3 text-sm text-indigo-600">
                  View recommendation →
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
