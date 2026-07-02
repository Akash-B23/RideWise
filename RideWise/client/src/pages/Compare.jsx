import { Link, Navigate, useSearchParams } from 'react-router-dom';

export function Compare() {
  const [searchParams] = useSearchParams();
  const searchId = searchParams.get('searchId');

  if (searchId) {
    return <Navigate to={`/recommendation/${searchId}?view=compare`} replace />;
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
      <h1 className="text-2xl font-bold text-slate-900">No comparison yet</h1>
      <p className="mt-3 text-slate-600">
        Run a ride search first, then view the full comparison from your recommendation
        results.
      </p>
      <Link
        to="/search"
        className="mt-6 inline-block rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
      >
        Search rides
      </Link>
    </div>
  );
}
