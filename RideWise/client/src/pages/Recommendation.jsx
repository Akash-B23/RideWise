import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { RideCard } from '../components/rideCard/RideCard';
import { ComparisonTable } from '../components/comparisonTable/ComparisonTable';
import { RideMap } from '../components/map/RideMap';
import { getRecommendation } from '../services/recommendation';

const tabs = [
  { id: 'recommendation', label: 'Best match' },
  { id: 'compare', label: 'All options' },
];

function RecommendationSkeleton() {
  return (
    <div
      className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8"
      role="status"
      aria-live="polite"
      aria-label="Loading ride recommendation"
    >
      <div className="rw-skeleton-line h-3 w-28" />
      <div className="rw-skeleton-line mt-3 h-8 max-w-lg" />
      <div className="rw-skeleton-line mt-2 h-4 max-w-xs" />
      <div className="rw-skeleton-line mt-5 h-52 rounded-2xl" />
      <div className="mt-5 flex gap-2 border-b border-slate-200 pb-2">
        <div className="rw-skeleton-line h-8 w-28 rounded-lg" />
        <div className="rw-skeleton-line h-8 w-24 rounded-lg" />
      </div>
      <div className="mt-5 grid gap-3 md:grid-cols-2">
        <div className="rw-skeleton-line h-44 rounded-2xl" />
        <div className="rw-skeleton-line h-44 rounded-2xl" />
      </div>
    </div>
  );
}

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
    return <RecommendationSkeleton />;
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
          {error}
        </p>
        <Link
          to="/search"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-amber-700 transition hover:text-amber-800"
        >
          <span aria-hidden="true">←</span>
          Start a new search
        </Link>
      </div>
    );
  }

  const rides = data?.rides || [];
  const ridesByProvider = rides.reduce((providers, ride) => {
    const current = providers[ride.provider];
    if (!current || ride.recommendation_score > current.recommendation_score) {
      providers[ride.provider] = ride;
    }
    return providers;
  }, {});
  const providerRides = Object.values(ridesByProvider);
  const recommendedRide = data?.recommendation || rides.find((ride) => ride.recommended);
  const otherRides = providerRides.filter((ride) => ride.id !== recommendedRide?.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600">
          <span>Search #{data.search_id}</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="normal-case tracking-normal text-slate-500">
            {data.preference} preference
          </span>
          {typeof data.distance_km === 'number' ? (
            <>
              <span className="text-slate-300" aria-hidden="true">
                ·
              </span>
              <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-bold normal-case tracking-normal text-slate-700">
                ~{data.distance_km} km
              </span>
            </>
          ) : null}
        </div>
        <h1 className="landing-display mt-2 text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
          {data.pickup}
          <span className="px-1.5 text-amber-500" aria-hidden="true">
            →
          </span>
          {data.destination}
        </h1>
      </header>

      <RideMap
        className="mb-4"
        pickup={data.pickup}
        destination={data.destination}
        pickupCoords={data.pickup_coords}
        destinationCoords={data.destination_coords}
      />

      <div
        className="mb-4 flex gap-1 border-b border-slate-200"
        role="tablist"
        aria-label="Ride result views"
      >
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeView === tab.id}
            onClick={() => setActiveView(tab.id)}
            className={[
              'border-b-2 px-3 py-2.5 text-sm font-bold transition',
              activeView === tab.id
                ? 'border-amber-400 text-slate-950'
                : 'border-transparent text-slate-500 hover:border-amber-200 hover:text-slate-800',
            ].join(' ')}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeView === 'recommendation' ? (
        <div className="space-y-3">
          {recommendedRide ? (
            <>
              <div className="rw-card-enter" style={{ '--rw-delay': '60ms' }}>
                <RideCard ride={recommendedRide} explanation={data.explanation} />
              </div>
              {otherRides.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {otherRides.map((ride, index) => (
                    <div
                      key={ride.id}
                      className="rw-card-enter"
                      style={{ '--rw-delay': `${140 + index * 90}ms` }}
                    >
                      <RideCard ride={ride} />
                    </div>
                  ))}
                </div>
              ) : null}
            </>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {rides.map((ride, index) => (
                <div
                  key={ride.id}
                  className="rw-card-enter"
                  style={{ '--rw-delay': `${60 + index * 90}ms` }}
                >
                  <RideCard ride={ride} />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <ComparisonTable rides={rides} />
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        <Link
          to="/search"
          className="inline-flex min-h-10 items-center rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-slate-950 shadow-rw-cta transition hover:bg-amber-300"
        >
          New search
        </Link>
        <Link
          to="/history"
          className="inline-flex min-h-10 items-center rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 transition hover:border-amber-300 hover:text-slate-950"
        >
          History
        </Link>
      </div>
    </div>
  );
}
