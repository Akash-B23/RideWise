import { BookRideButton } from './BookRideButton';

const providerStyles = {
  uber: {
    icon: 'car',
    chip: 'border-slate-700 bg-slate-950 text-white',
    iconShell: 'border-slate-200 bg-slate-50 text-slate-900',
  },
  ola: {
    icon: 'car',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconShell: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  rapido: {
    icon: 'motorbike',
    chip: 'border-amber-200 bg-amber-50 text-amber-900',
    iconShell: 'border-amber-200 bg-amber-50 text-amber-700',
  },
};

function formatProvider(name = '') {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function formatFare(value) {
  return `₹${Number(value).toFixed(0)}`;
}

export function RideCard({ ride, explanation = [] }) {
  if (!ride) {
    return null;
  }

  const provider = providerStyles[ride.provider] || providerStyles.uber;
  const isRecommended = Boolean(ride.recommended);

  return (
    <article
      aria-label={`${formatProvider(ride.provider)} ${isRecommended ? 'recommended ride' : 'ride option'}`}
      className={[
        'rw-ride-card h-full rounded-2xl border bg-white p-4 shadow-rw-panel sm:p-5',
        isRecommended
          ? 'rw-ride-card-recommended border-amber-300'
          : 'border-slate-200 hover:border-amber-200',
      ].join(' ')}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${provider.iconShell}`}
          >
            <i aria-hidden="true" className={`ti ti-${provider.icon} text-lg`} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded-md border px-2 py-0.5 text-sm font-extrabold ${provider.chip}`}>
                {formatProvider(ride.provider)}
              </span>
              {isRecommended && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-950">
                  Recommended
                </span>
              )}
              {ride.is_cheapest && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-emerald-800">
                  Cheapest
                </span>
              )}
              {ride.is_fastest && (
                <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-sky-800">
                  Fastest
                </span>
              )}
              {ride.is_best_value && (
                <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-violet-800">
                  Best value
                </span>
              )}
              {ride.pareto_optimal && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-700">
                  Pareto
                </span>
              )}
            </div>
            <p className="mt-1 text-sm font-medium text-slate-500">{ride.vehicle_type}</p>
          </div>
        </div>

        <div className="shrink-0 text-right">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Simulated fare</p>
          <p className="landing-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[1.75rem]">
            {formatFare(ride.fare)}
          </p>
          {ride.predicted_fare != null && (
            <p className="mt-0.5 text-xs font-semibold text-slate-500">
              ML {formatFare(ride.predicted_fare)}
            </p>
          )}
        </div>
      </div>

      <dl className="mt-4 grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">ETA</dt>
          <dd className="mt-0.5 text-base font-extrabold text-slate-900">{ride.eta} min</dd>
          {ride.predicted_eta != null && (
            <p className="text-[10px] font-semibold text-slate-500">ML {ride.predicted_eta} min</p>
          )}
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Rating</dt>
          <dd className="mt-0.5 text-base font-extrabold text-slate-900">★ {ride.rating}</dd>
        </div>
        <div className="rounded-xl bg-slate-50 px-3 py-2.5">
          <dt className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Open</dt>
          <dd
            className={`mt-0.5 text-base font-extrabold ${
              ride.availability ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {ride.availability ? 'Yes' : 'No'}
          </dd>
        </div>
      </dl>

      {explanation.length > 0 && (
        <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50/70 p-3" aria-live="polite">
          <h3 className="flex items-center gap-1.5 text-sm font-extrabold text-slate-950">
            <i aria-hidden="true" className="ti ti-bulb text-amber-600" />
            Why this ride?
          </h3>
          <ul className="mt-2 space-y-1.5 text-sm leading-5 text-slate-600">
            {explanation.map((reason, index) => (
              <li
                key={reason}
                className="rw-reason flex items-start gap-2"
                style={{ '--rw-delay': `${120 + index * 100}ms` }}
              >
                <span aria-hidden="true" className="mt-0.5 text-amber-600">
                  ·
                </span>
                <span>{reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        <BookRideButton provider={ride.provider} className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300" />
        <p className="mt-1.5 text-[11px] text-slate-500">
          Opens the {formatProvider(ride.provider)} website. RideWise does not book or charge for rides.
        </p>
      </div>
    </article>
  );
}
