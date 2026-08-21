import { useEffect, useRef, useState } from 'react';
import { BookRideButton } from '../rideCard/BookRideButton';

const columns = [
  { key: 'provider', label: 'Provider', align: 'left' },
  { key: 'vehicle_type', label: 'Vehicle', align: 'left' },
  { key: 'fare', label: 'Simulated fare', align: 'right' },
  { key: 'predicted_fare', label: 'ML fare', align: 'right' },
  { key: 'eta', label: 'Simulated ETA', align: 'right' },
  { key: 'predicted_eta', label: 'ML ETA', align: 'right' },
  { key: 'rating', label: 'Rating', align: 'right' },
  { key: 'availability', label: 'Available', align: 'center' },
  { key: 'surge', label: 'Surge', align: 'right' },
  { key: 'recommendation_score', label: 'Score', align: 'right' },
  { key: 'rank', label: 'Rank', align: 'right' },
  { key: 'book', label: 'Book', align: 'center' },
];

function formatProvider(name = '') {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function getSortValue(ride, key) {
  if (key === 'book') {
    return String(ride.provider || '').toLowerCase();
  }
  if (key === 'provider' || key === 'vehicle_type') {
    return String(ride[key] || '').toLowerCase();
  }
  if (key === 'availability') {
    return ride.availability ? 1 : 0;
  }
  return Number(ride[key]) || 0;
}

function RideBadges({ ride }) {
  const badges = [];
  if (ride.recommended) badges.push({ label: 'Recommended', className: 'bg-amber-400 text-slate-950' });
  if (ride.is_cheapest) badges.push({ label: 'Cheapest', className: 'bg-emerald-400 text-slate-950' });
  if (ride.is_fastest) badges.push({ label: 'Fastest', className: 'bg-sky-400 text-slate-950' });
  if (ride.is_best_value) badges.push({ label: 'Best value', className: 'bg-violet-300 text-slate-950' });
  if (ride.pareto_optimal) badges.push({ label: 'Pareto', className: 'bg-slate-200 text-slate-800' });
  return (
    <span className="mt-1 flex flex-wrap gap-1">
      {badges.map((badge) => (
        <span
          key={badge.label}
          className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide ${badge.className}`}
        >
          {badge.label}
        </span>
      ))}
    </span>
  );
}

function SortableHeader({ column, sortKey, sortDirection, onSort }) {
  const isActive = sortKey === column.key;
  const directionLabel = isActive
    ? sortDirection === 'asc'
      ? 'ascending'
      : 'descending'
    : 'not sorted';
  const alignmentClass = {
    left: 'text-left',
    right: 'text-right',
    center: 'text-center',
  }[column.align];

  return (
    <th
      scope="col"
      aria-sort={directionLabel}
      className={`sticky top-0 z-10 bg-slate-950/95 px-3 py-2.5 ${alignmentClass} backdrop-blur sm:px-4`}
    >
      <button
        type="button"
        onClick={() => onSort(column.key)}
        className={`inline-flex w-full items-center gap-2 ${alignmentClass} text-xs font-extrabold uppercase tracking-[0.12em] text-slate-300 transition hover:text-amber-300 focus-visible:text-amber-300 ${
          column.align === 'right' ? 'justify-end' : column.align === 'center' ? 'justify-center' : ''
        }`}
        aria-label={`Sort by ${column.label}, currently ${directionLabel}`}
      >
        <span>{column.label}</span>
        <span aria-hidden="true" className={isActive ? 'text-amber-300' : 'text-slate-600'}>
          {isActive ? (sortDirection === 'asc' ? '↑' : '↓') : '↕'}
        </span>
      </button>
    </th>
  );
}

export function ComparisonTable({ rides = [] }) {
  const [sortKey, setSortKey] = useState('rank');
  const [sortDirection, setSortDirection] = useState('asc');
  const [sortPulse, setSortPulse] = useState(false);
  const pulseTimeoutRef = useRef(null);

  useEffect(() => {
    return () => window.clearTimeout(pulseTimeoutRef.current);
  }, []);

  if (rides.length === 0) {
    return (
      <p className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500 shadow-sm">
        No rides to compare.
      </p>
    );
  }

  function handleSort(nextKey) {
    const nextDirection =
      sortKey === nextKey ? (sortDirection === 'asc' ? 'desc' : 'asc') : 'asc';
    setSortKey(nextKey);
    setSortDirection(nextDirection);
    setSortPulse(false);
    window.requestAnimationFrame(() => setSortPulse(true));
    window.clearTimeout(pulseTimeoutRef.current);
    pulseTimeoutRef.current = window.setTimeout(() => setSortPulse(false), 520);
  }

  const sortedRides = [...rides].sort((a, b) => {
    const aValue = getSortValue(a, sortKey);
    const bValue = getSortValue(b, sortKey);
    if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
    if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <section aria-labelledby="comparison-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="comparison-heading" className="landing-display text-lg font-extrabold tracking-tight text-slate-950">
            All options
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Simulated quotes are RideWise model prices — not live Uber/Ola/Rapido fares. ML columns are model predictions.
          </p>
        </div>
        <p className="text-xs font-semibold text-slate-500">Click a column to sort</p>
      </div>

      <div className="rw-comparison-shell max-h-[28rem] overflow-auto rounded-2xl border border-slate-800 bg-slate-950 shadow-rw-panel">
        <table className="min-w-[1100px] w-full border-separate border-spacing-0 text-sm">
          <caption className="sr-only">Sortable comparison of simulated and ML-predicted rides</caption>
          <thead>
            <tr>
              {columns.map((column) => (
                <SortableHeader
                  key={column.key}
                  column={column}
                  sortKey={sortKey}
                  sortDirection={sortDirection}
                  onSort={handleSort}
                />
              ))}
            </tr>
          </thead>
          <tbody className={sortPulse ? 'rw-sort-pulse' : ''}>
            {sortedRides.map((ride) => (
              <tr
                key={ride.id || `${ride.provider}-${ride.vehicle_type}`}
                className={[
                  'group transition duration-200',
                  ride.recommended
                    ? 'bg-amber-400/10 hover:bg-amber-400/20'
                    : 'odd:bg-slate-900/90 even:bg-slate-800/55 hover:bg-slate-700/80',
                ].join(' ')}
              >
                <td className="border-t border-slate-800 px-3 py-3 font-extrabold text-white sm:px-4">
                  <span className="block">{formatProvider(ride.provider)}</span>
                  <RideBadges ride={ride} />
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-slate-300 sm:px-4">{ride.vehicle_type}</td>
                <td className="border-t border-slate-800 px-3 py-3 text-right font-extrabold text-white sm:px-4">
                  ₹{Number(ride.fare).toFixed(0)}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  {ride.predicted_fare != null ? `₹${Number(ride.predicted_fare).toFixed(0)}` : '—'}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  {ride.eta} min
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  {ride.predicted_eta != null ? `${ride.predicted_eta} min` : '—'}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  ★ {ride.rating}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-center sm:px-4">
                  <span className={ride.availability ? 'font-bold text-emerald-300' : 'font-bold text-red-300'}>
                    {ride.availability ? 'Yes' : 'No'}
                  </span>
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  {ride.surge != null ? Number(ride.surge).toFixed(2) : '—'}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right font-extrabold text-white sm:px-4">
                  {Number(ride.recommendation_score).toFixed(2)}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-right text-slate-300 sm:px-4">
                  {ride.rank ?? '—'}
                </td>
                <td className="border-t border-slate-800 px-3 py-3 text-center sm:px-4">
                  <BookRideButton
                    provider={ride.provider}
                    className="inline-flex min-h-8 items-center justify-center rounded-lg bg-amber-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950 transition hover:bg-amber-300"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
