import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { searchRides } from '../services/rides';

const preferences = [
  { value: 'cheapest', label: 'Cheapest', description: 'Prioritize lowest fare' },
  { value: 'fastest', label: 'Fastest', description: 'Prioritize shortest ETA' },
  { value: 'balanced', label: 'Balanced', description: 'Balance fare and wait time' },
];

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
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">Search rides</h1>
        <p className="mt-2 text-slate-600">
          Enter your route and preference — we will compare Uber, Ola, and Rapido for you.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div>
          <label htmlFor="pickup" className="block text-sm font-medium text-slate-700">
            Pickup location
          </label>
          <input
            id="pickup"
            type="text"
            required
            value={pickup}
            onChange={(event) => setPickup(event.target.value)}
            placeholder="e.g. Anna Nagar"
            className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="destination" className="block text-sm font-medium text-slate-700">
            Destination
          </label>
          <input
            id="destination"
            type="text"
            required
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
            placeholder="e.g. T Nagar"
            className="mt-1 w-full rounded-lg border border-slate-300 px-4 py-3 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <fieldset>
          <legend className="block text-sm font-medium text-slate-700">Preference</legend>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {preferences.map((option) => (
              <label
                key={option.value}
                className={[
                  'cursor-pointer rounded-xl border p-4 transition',
                  preference === option.value
                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-600/20'
                    : 'border-slate-200 hover:border-slate-300',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="preference"
                  value={option.value}
                  checked={preference === option.value}
                  onChange={(event) => setPreference(event.target.value)}
                  className="sr-only"
                />
                <span className="block font-semibold text-slate-900">{option.label}</span>
                <span className="mt-1 block text-xs text-slate-500">{option.description}</span>
              </label>
            ))}
          </div>
        </fieldset>

        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Searching...' : 'Compare rides'}
        </button>
      </form>
    </div>
  );
}
