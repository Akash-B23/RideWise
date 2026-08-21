import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { RideCard } from '../components/rideCard/RideCard';
import { BookRideButton } from '../components/rideCard/BookRideButton';
import { ComparisonTable } from '../components/comparisonTable/ComparisonTable';
import { RideMap } from '../components/map/RideMap';
import { getRecommendation } from '../services/recommendation';

const tabs = [
  { id: 'recommendation', label: 'Best match' },
  { id: 'compare', label: 'All options' },
];

function formatProvider(name = '') {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function AlternativeCard({ title, ride }) {
  if (!ride) return null;
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">{title}</p>
      <p className="mt-1 font-extrabold text-slate-950">
        {formatProvider(ride.provider)} {ride.vehicle_type}
      </p>
      <p className="mt-1 text-sm text-slate-600">
        Simulated ₹{Number(ride.fare).toFixed(0)} · {ride.eta} min
      </p>
      <div className="mt-3">
        <BookRideButton
          provider={ride.provider}
          className="inline-flex min-h-9 w-full items-center justify-center rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-extrabold text-slate-800 transition hover:border-amber-300 hover:bg-amber-50"
        />
      </div>
    </div>
  );
}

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
  const recommendedRide = data?.recommendation || rides.find((ride) => ride.recommended);
  const alternatives = data?.alternatives || {};
  const pareto = (data?.pareto || []).filter((ride) => ride.id !== recommendedRide?.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-4">
        <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600">
          <span>Search #{data.search_id}</span>
          <span className="text-slate-300" aria-hidden="true">
            ·
          </span>
          <span className="normal-case tracking-normal text-slate-500">{data.preference} preference</span>
        </div>
        <h1 className="landing-display mt-2 text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
          {data.pickup}
          <span className="px-1.5 text-amber-500" aria-hidden="true">
            →
          </span>
          {data.destination}
        </h1>
        {data.recommendation_confidence ? (
          <p className="mt-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-600">
            <span className="font-extrabold text-slate-950">{data.recommendation_confidence.label}.</span>{' '}
            {data.recommendation_confidence.detail}
          </p>
        ) : null}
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
        <div className="space-y-4">
          {recommendedRide ? (
            <RideCard ride={recommendedRide} explanation={data.explanation} />
          ) : (
            <p className="rounded-xl border border-slate-200 bg-white px-4 py-6 text-sm text-slate-500">
              No recommendation stored for this search.
            </p>
          )}

          <div>
            <h2 className="landing-display text-lg font-extrabold text-slate-950">Alternatives</h2>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              <AlternativeCard title="Cheapest" ride={alternatives.cheapest} />
              <AlternativeCard title="Fastest" ride={alternatives.fastest} />
              <AlternativeCard title="Best value" ride={alternatives.best_value} />
            </div>
          </div>

          {pareto.length > 0 ? (
            <div>
              <h2 className="landing-display text-lg font-extrabold text-slate-950">Other Pareto-optimal options</h2>
              <p className="mt-1 text-xs text-slate-500">
                These rides are not dominated on both fare and ETA.
              </p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                {pareto.slice(0, 4).map((ride) => (
                  <RideCard key={ride.id || `${ride.provider}-${ride.vehicle_type}`} ride={ride} />
                ))}
              </div>
            </div>
          ) : null}

          {data.fare_trend ? (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-slate-700">
              <p className="font-extrabold text-slate-950">Book now vs wait</p>
              <p className="mt-1">{data.book_vs_wait}</p>
              <p className="mt-1 text-xs text-slate-500">
                Synthetic model trend: fares may {data.fare_trend.direction} (now ₹
                {Number(data.fare_trend.current_fare).toFixed(0)}, later ₹
                {Number(data.fare_trend.predicted_fare).toFixed(0)}). {data.fare_trend.disclaimer}
              </p>
            </div>
          ) : null}
        </div>
      ) : (
        <div className="space-y-4">
          <ComparisonTable rides={rides} />
          {recommendedRide ? (
            <div className="rounded-2xl border border-amber-200 bg-white px-4 py-4">
              <p className="text-sm font-extrabold text-slate-950">
                Book the recommended {formatProvider(recommendedRide.provider)} {recommendedRide.vehicle_type}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                RideWise compares options only. Booking continues on the {formatProvider(recommendedRide.provider)} website.
              </p>
              <div className="mt-3">
                <BookRideButton provider={recommendedRide.provider} />
              </div>
            </div>
          ) : null}
        </div>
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
