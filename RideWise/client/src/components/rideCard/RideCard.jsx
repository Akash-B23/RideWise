const providerStyles = {
  uber: 'bg-slate-900 text-white',
  ola: 'bg-green-600 text-white',
  rapido: 'bg-yellow-500 text-slate-900',
};

function formatProvider(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function RideCard({ ride, explanation = [] }) {
  if (!ride) {
    return null;
  }

  return (
    <article className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">
            Recommended ride
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span
              className={`rounded-lg px-3 py-1 text-sm font-bold ${providerStyles[ride.provider] || 'bg-slate-700 text-white'}`}
            >
              {formatProvider(ride.provider)}
            </span>
            <span className="text-slate-600">{ride.vehicle_type}</span>
          </div>
        </div>
        <p className="text-3xl font-bold text-slate-900">₹{ride.fare.toFixed(0)}</p>
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-4 text-center">
        <div className="rounded-xl bg-white p-3 shadow-sm">
          <dt className="text-xs text-slate-500">ETA</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">{ride.eta} min</dd>
        </div>
        <div className="rounded-xl bg-white p-3 shadow-sm">
          <dt className="text-xs text-slate-500">Rating</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">⭐ {ride.rating}</dd>
        </div>
        <div className="rounded-xl bg-white p-3 shadow-sm">
          <dt className="text-xs text-slate-500">Score</dt>
          <dd className="mt-1 text-lg font-semibold text-slate-900">
            {ride.recommendation_score.toFixed(2)}
          </dd>
        </div>
      </dl>

      {explanation.length > 0 && (
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-900">Why this ride?</h3>
          <ul className="mt-2 space-y-1 text-sm text-slate-600">
            {explanation.map((reason) => (
              <li key={reason} className="flex items-start gap-2">
                <span className="text-indigo-500">•</span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
