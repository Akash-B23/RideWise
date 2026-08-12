import { Link, Navigate, useSearchParams } from 'react-router-dom';

export function Compare() {
  const [searchParams] = useSearchParams();
  const searchId = searchParams.get('searchId');

  if (searchId) {
    return <Navigate to={`/recommendation/${searchId}?view=compare`} replace />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 sm:py-24">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-rw-panel sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-2xl text-amber-600">
          <i aria-hidden="true" className="ti ti-arrows-left-right" />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-amber-600">Side-by-side clarity</p>
        <h1 className="landing-display mt-3 text-3xl font-extrabold tracking-[-0.04em] text-slate-950">
          No comparison yet
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base leading-7 text-slate-600">
          Run a ride search first, then open the full comparison from your recommendation results.
        </p>
        <Link
          to="/search"
          className="mt-7 inline-flex min-h-11 items-center rounded-xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-rw-cta transition hover:-translate-y-0.5 hover:bg-amber-300"
        >
          Search rides
        </Link>
      </div>
    </div>
  );
}
