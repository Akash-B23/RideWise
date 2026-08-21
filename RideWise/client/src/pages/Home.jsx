import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchRides } from '../services/rides';

const preferences = [
  { value: 'cheapest', label: 'Cheapest', description: 'Lowest fare first' },
  { value: 'fastest', label: 'Fastest', description: 'Shortest ETA first' },
  { value: 'balanced', label: 'Balanced', description: 'Fare and wait together' },
  { value: 'best_value', label: 'Best value', description: 'Trade-off between fare and ETA' },
];

const CHENNAI_AREAS = [
  'Anna Nagar',
  'T Nagar',
  'Adyar',
  'Velachery',
  'OMR',
  'Chennai International Airport',
  'Egmore',
  'Porur',
  'Tambaram',
];

const providerSkeletons = [
  { name: 'Uber', icon: 'car' },
  { name: 'Ola', icon: 'car' },
  { name: 'Rapido', icon: 'motorbike' },
];

const SEARCH_STAGES = [
  'Geocoding pickup and destination',
  'Calculating the Chennai route',
  'Generating simulated Uber, Ola, and Rapido quotes',
  'Waiting for ML fare and ETA predictions',
  'Ranking rides for your preference',
];

function SearchProgress() {
  const [stage, setStage] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStage((current) => (current + 1) % SEARCH_STAGES.length);
    }, 900);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <section
      className="rw-card-enter mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 p-4 text-white shadow-rw-panel sm:p-5"
      role="status"
      aria-live="polite"
      aria-label="Searching ride providers"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-300">
            {SEARCH_STAGES[stage]}
          </p>
          <h2 className="landing-display mt-1 text-lg font-extrabold tracking-tight">
            Finding your best match
          </h2>
        </div>
        <div className="flex items-center gap-2 text-sm text-slate-400">
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
          Uber · Ola · Rapido
        </div>
      </div>

      <div
        className="mt-4 h-1 overflow-hidden rounded-full bg-slate-800"
        role="progressbar"
        aria-label="Searching ride providers"
        aria-valuetext="Checking Uber, Ola, and Rapido"
      >
        <span className="rw-progress-bar block h-full rounded-full bg-amber-400" />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        {providerSkeletons.map((provider) => (
          <div
            key={provider.name}
            className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/75 px-3 py-2.5"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-500">
              <i aria-hidden="true" className={`ti ti-${provider.icon} text-base`} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-200">{provider.name}</p>
              <span className="mt-1.5 block h-1.5 w-20 animate-pulse rounded bg-slate-800" />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Home() {
  const navigate = useNavigate();
  const [pickup, setPickup] = useState('');
  const [destination, setDestination] = useState('');
  const [preference, setPreference] = useState('balanced');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await searchRides({
        pickup: pickup.trim(),
        destination: destination.trim(),
        preference,
      });

      navigate(`/recommendation/${response.data.search_id}`);
    } catch (err) {
      setError(err.message || 'Failed to search rides. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8">
      <div className="mb-5 max-w-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-600">
          Chennai · Uber · Ola · Rapido
        </p>
        <h1 className="landing-display mt-2 text-2xl font-extrabold tracking-[-0.04em] text-slate-950 sm:text-3xl">
          Compare rides in one search
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
          Pick two Chennai areas and a preference. We rank the best option for this route.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        aria-busy={loading}
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-rw-panel sm:p-5"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="group">
            <label
              htmlFor="pickup"
              className="block text-sm font-semibold text-slate-700 transition-colors group-focus-within:text-amber-700"
            >
              Pickup
            </label>
            <div className="relative mt-1.5">
              <i
                aria-hidden="true"
                className="ti ti-map-pin absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-slate-400 transition-colors group-focus-within:text-amber-500"
              />
              <input
                id="pickup"
                type="text"
                required
                disabled={loading}
                value={pickup}
                onChange={(event) => setPickup(event.target.value)}
                placeholder="e.g. Anna Nagar"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 pl-10 text-slate-900 placeholder:text-slate-400 transition hover:border-slate-400 focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>

          <div className="group">
            <label
              htmlFor="destination"
              className="block text-sm font-semibold text-slate-700 transition-colors group-focus-within:text-amber-700"
            >
              Destination
            </label>
            <div className="relative mt-1.5">
              <i
                aria-hidden="true"
                className="ti ti-flag absolute left-3.5 top-1/2 -translate-y-1/2 text-base text-slate-400 transition-colors group-focus-within:text-amber-500"
              />
              <input
                id="destination"
                type="text"
                required
                disabled={loading}
                value={destination}
                onChange={(event) => setDestination(event.target.value)}
                placeholder="e.g. T Nagar"
                className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 pl-10 text-slate-900 placeholder:text-slate-400 transition hover:border-slate-400 focus:border-amber-400 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/15 disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Supported Chennai areas">
          {CHENNAI_AREAS.map((area) => (
            <button
              key={area}
              type="button"
              disabled={loading}
              onClick={() => {
                if (!pickup.trim()) {
                  setPickup(area);
                  return;
                }
                if (!destination.trim() || destination.trim() === pickup.trim()) {
                  setDestination(area);
                }
              }}
              className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 disabled:opacity-50"
            >
              {area}
            </button>
          ))}
        </div>

        <fieldset className="mt-4">
          <legend className="text-sm font-semibold text-slate-700">Preference</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {preferences.map((option) => (
              <label
                key={option.value}
                className={[
                  'cursor-pointer rounded-xl border px-3 py-3 transition focus-within:ring-4 focus-within:ring-amber-400/15',
                  preference === option.value
                    ? 'border-amber-400 bg-amber-50'
                    : 'border-slate-200 bg-slate-50 hover:border-amber-300 hover:bg-white',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="preference"
                  value={option.value}
                  checked={preference === option.value}
                  onChange={(event) => setPreference(event.target.value)}
                  disabled={loading}
                  className="sr-only"
                />
                <span className="flex items-center justify-between gap-2">
                  <span className="block text-sm font-bold text-slate-900">{option.label}</span>
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-full ${
                      preference === option.value ? 'bg-amber-400' : 'bg-slate-300'
                    }`}
                  />
                </span>
                <span className="mt-0.5 block text-xs leading-5 text-slate-500">
                  {option.description}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p
            className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-slate-950 shadow-rw-cta transition hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-950/25 border-t-slate-950" />
              Comparing...
            </>
          ) : (
            <>
              Compare rides
              <span aria-hidden="true">→</span>
            </>
          )}
        </button>
      </form>

      {loading && <SearchProgress />}
    </div>
  );
}
