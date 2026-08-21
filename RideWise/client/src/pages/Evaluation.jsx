import { useEffect, useState } from 'react';
import { getEvaluation } from '../services/evaluation';

function MetricCard({ title, metrics }) {
  if (!metrics) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <h3 className="font-extrabold text-slate-950">{title}</h3>
        <p className="mt-2 text-sm text-slate-500">Metrics not generated yet. Train the ML service to populate this card.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <h3 className="font-extrabold text-slate-950">{title}</h3>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        {['mae', 'rmse', 'r2'].map((key) => (
          <div key={key} className="rounded-xl bg-slate-50 px-2 py-3">
            <dt className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{key}</dt>
            <dd className="mt-1 text-lg font-extrabold text-slate-950">{metrics[key]}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function BarRow({ label, value, max }) {
  const width = max > 0 ? Math.max(6, (value / max) * 100) : 0;
  return (
    <div className="mt-2">
      <div className="flex items-center justify-between text-xs font-semibold text-slate-600">
        <span>{label}</span>
        <span>{value}</span>
      </div>
      <div className="mt-1 h-2 rounded-full bg-slate-100">
        <div className="h-2 rounded-full bg-amber-400" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

export function Evaluation() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const response = await getEvaluation();
        if (!cancelled) setData(response.data);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Failed to load evaluation.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const baselines = data?.recommendation?.baselines || [];
  const ablation = data?.recommendation?.ablation || [];
  const maxProduct = Math.max(
    0,
    ...baselines.map((row) => Number(row.cost_time_product) || 0),
    ...ablation.map((row) => Number(row.cost_time_product) || 0)
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-amber-600">Project evaluation</p>
      <h1 className="landing-display mt-2 text-3xl font-extrabold text-slate-950">Model dashboard</h1>
      <p className="mt-2 text-sm text-slate-600">
        Internal metrics for the synthetic RideWise fare/ETA models and recommendation baselines. Not live market data.
      </p>

      {loading && <p className="mt-6 text-sm text-slate-500">Loading evaluation…</p>}
      {error && (
        <p className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      )}

      {data && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-3 md:grid-cols-2">
            <MetricCard title="Fare model" metrics={data.ml?.fare} />
            <MetricCard title="ETA model" metrics={data.ml?.eta} />
          </div>

          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="font-extrabold text-slate-950">Recommendation baselines (cost × time)</h2>
            {baselines.map((row) => (
              <BarRow
                key={row.method}
                label={row.method}
                value={row.cost_time_product}
                max={maxProduct}
              />
            ))}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-4">
            <h2 className="font-extrabold text-slate-950">Ablation (cost × time)</h2>
            {ablation.map((row) => (
              <BarRow
                key={row.method}
                label={row.method}
                value={row.cost_time_product}
                max={maxProduct}
              />
            ))}
          </section>
        </div>
      )}
    </div>
  );
}
