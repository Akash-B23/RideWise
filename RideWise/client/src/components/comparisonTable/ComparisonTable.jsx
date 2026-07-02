function formatProvider(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function ComparisonTable({ rides = [] }) {
  if (rides.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 p-8 text-center text-slate-500">
        No rides to compare.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50">
          <tr>
            <th className="px-4 py-3 text-left font-semibold text-slate-700">Provider</th>
            <th className="px-4 py-3 text-left font-semibold text-slate-700">Vehicle</th>
            <th className="px-4 py-3 text-right font-semibold text-slate-700">Fare</th>
            <th className="px-4 py-3 text-right font-semibold text-slate-700">ETA</th>
            <th className="px-4 py-3 text-right font-semibold text-slate-700">Rating</th>
            <th className="px-4 py-3 text-center font-semibold text-slate-700">Available</th>
            <th className="px-4 py-3 text-right font-semibold text-slate-700">Score</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rides.map((ride) => (
            <tr
              key={ride.id}
              className={ride.recommended ? 'bg-indigo-50/60' : 'hover:bg-slate-50'}
            >
              <td className="px-4 py-3 font-medium text-slate-900">
                {formatProvider(ride.provider)}
                {ride.recommended && (
                  <span className="ml-2 rounded-full bg-indigo-600 px-2 py-0.5 text-xs text-white">
                    Best
                  </span>
                )}
              </td>
              <td className="px-4 py-3 text-slate-600">{ride.vehicle_type}</td>
              <td className="px-4 py-3 text-right font-medium text-slate-900">
                ₹{ride.fare.toFixed(0)}
              </td>
              <td className="px-4 py-3 text-right text-slate-600">{ride.eta} min</td>
              <td className="px-4 py-3 text-right text-slate-600">{ride.rating}</td>
              <td className="px-4 py-3 text-center">
                {ride.availability ? (
                  <span className="text-green-600">Yes</span>
                ) : (
                  <span className="text-red-500">No</span>
                )}
              </td>
              <td className="px-4 py-3 text-right font-medium text-slate-900">
                {ride.recommendation_score.toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
