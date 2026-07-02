import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { RideCard } from '../components/rideCard/RideCard';
import { ComparisonTable } from '../components/comparisonTable/ComparisonTable';
import { getRecommendation } from '../services/recommendation';

const tabs = [
  { id: 'recommendation', label: 'Recommendation' },
  { id: 'compare', label: 'Full comparison' },
];

export function Recommendation() {
  const { searchId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = searchParams.get('view') === 'compare' ? 'compare' : 'recommendation';

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function loadRecommendation() {
      setLoading(true);
      setError('');

      try {
        const response = await getRecommendation(searchId);
        if (!cancelled) {
          setData(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load recommendation.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadRecommendation();

    return () => {
      cancelled = true;
    };
  }, [searchId]);

  function setActiveView(view) {
    if (view === 'compare') {
      setSearchParams({ view: 'compare' });
      return;
    }

    setSearchParams({});
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6">
        <p className="text-slate-600">Loading recommendation...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
        <Link
          to="/search"
          className="mt-4 inline-block text-sm font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Start a new search
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
          Search #{data.search_id}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-slate-900">
          {data.pickup} → {data.destination}
        </h1>
        <p className="mt-2 capitalize text-slate-600">{data.preference} preference</p>
      </div>

      <div className="mb-6 flex gap-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveView(tab.id)}
            className={[
              'border-b-2 px-4 py-2 text-sm font-semibold transition',
              activeView === tab.id
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeView === 'recommendation' ? (
        <RideCard ride={data.recommendation} explanation={data.explanation} />
      ) : (
        <ComparisonTable rides={data.rides} />
      )}

      <div className="mt-8 flex flex-wrap gap-4">
        <Link
          to="/search"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          New search
        </Link>
        <Link
          to="/history"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          View history
        </Link>
      </div>
    </div>
  );
}
