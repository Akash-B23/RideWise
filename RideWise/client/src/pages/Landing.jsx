import { Link } from 'react-router-dom';

const steps = [
  {
    number: '01',
    icon: '📍',
    title: 'Enter your locations',
    description:
      'Type your pickup and destination, then choose a preference — cheapest, fastest, or balanced.',
  },
  {
    number: '02',
    icon: '🔍',
    title: 'We compare every provider',
    description:
      'RideWise fetches fares, ETAs, ratings, and availability from Uber, Ola, and Rapido at once.',
  },
  {
    number: '03',
    icon: '⭐',
    title: 'Get the best recommendation',
    description:
      'Our scoring engine ranks every option and highlights the ride that fits you best.',
  },
];

const preferences = [
  {
    id: 'cheapest',
    label: 'Cheapest',
    icon: '💰',
    highlight: '60% fare weight',
    description: 'Prioritizes the lowest fare while still weighing ETA, rating, and availability.',
  },
  {
    id: 'fastest',
    label: 'Fastest',
    icon: '⚡',
    highlight: '60% ETA weight',
    description: 'Gets you moving sooner — ideal when every minute counts.',
  },
  {
    id: 'balanced',
    label: 'Balanced',
    icon: '⚖️',
    highlight: '35% fare · 35% ETA',
    description: 'The sweet spot when you want fair price and reasonable wait time.',
  },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <header className="border-b border-white/10 bg-slate-950/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2 text-lg font-bold text-white">
            <span aria-hidden="true">🚖</span>
            <span>RideWise</span>
          </Link>
          <Link
            to="/search"
            className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:border-amber-400 hover:text-amber-400"
          >
            Compare Rides Now
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-slate-950 to-slate-950"
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute -right-24 top-20 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-400/30 bg-amber-400/10 px-4 py-1.5 text-sm font-medium text-amber-300">
            <span aria-hidden="true">✦</span>
            One search. Three providers. Smarter rides.
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
            Stop juggling apps.
            <span className="mt-2 block text-amber-400">Compare Uber, Ola &amp; Rapido in one place.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl">
            RideWise aggregates fares, wait times, and ratings from every major
            ride-hailing provider — then recommends the best option based on what
            matters most to you.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              to="/search"
              className="rounded-xl bg-amber-400 px-7 py-4 text-base font-bold text-slate-950 shadow-lg shadow-amber-400/25 transition hover:bg-amber-300"
            >
              Compare Rides Now
            </Link>
            <p className="text-sm text-slate-400">No sign-up required · Free to use</p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-3">
            {['Uber', 'Ola', 'Rapido'].map((provider) => (
              <div
                key={provider}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg">
                  🚗
                </span>
                <div>
                  <p className="font-semibold text-white">{provider}</p>
                  <p className="text-xs text-slate-400">Live fare &amp; ETA</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-white/10 bg-slate-900">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
              How it works
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              From search to recommendation in three steps
            </h2>
            <p className="mt-4 text-slate-400">
              No more opening three apps and guessing which ride is actually best.
            </p>
          </div>

          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {steps.map((step) => (
              <li
                key={step.number}
                className="relative rounded-2xl border border-white/10 bg-slate-950/50 p-6"
              >
                <span className="text-xs font-bold uppercase tracking-widest text-amber-400/70">
                  Step {step.number}
                </span>
                <span className="mt-4 flex h-12 w-12 items-center justify-center rounded-xl bg-amber-400/10 text-2xl">
                  {step.icon}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-white">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {step.description}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why RideWise */}
      <section className="border-t border-white/10">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">
              Why RideWise
            </p>
            <h2 className="mt-2 text-3xl font-bold text-white sm:text-4xl">
              A recommendation engine that thinks like you do
            </h2>
            <p className="mt-4 text-slate-400">
              Every ride is scored on fare, ETA, rating, and availability — weighted
              differently depending on your preference. Pick your priority and we do
              the math.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {preferences.map((pref) => (
              <article
                key={pref.id}
                className="rounded-2xl border border-white/10 bg-gradient-to-b from-white/5 to-transparent p-6"
              >
                <span className="text-3xl">{pref.icon}</span>
                <h3 className="mt-4 text-xl font-semibold text-white">{pref.label}</h3>
                <p className="mt-1 text-sm font-medium text-amber-400">{pref.highlight}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-400">
                  {pref.description}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-slate-900/80 p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-widest text-slate-500">
              The formula
            </p>
            <p className="mt-3 font-mono text-sm leading-relaxed text-slate-300 sm:text-base">
              Score = (w₁ × Fare) + (w₂ × ETA) + (w₃ × Availability) + (w₄ × Rating)
            </p>
            <p className="mt-3 text-sm text-slate-400">
              The ride with the highest score wins. Every recommendation comes with a
              clear explanation of why it was chosen.
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-white/10 bg-gradient-to-r from-amber-500/20 via-slate-900 to-indigo-500/20">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              Ready to find your best ride?
            </h2>
            <p className="mt-2 text-slate-400">
              Enter your route and let RideWise do the comparing.
            </p>
          </div>
          <Link
            to="/search"
            className="shrink-0 rounded-xl bg-amber-400 px-7 py-4 text-base font-bold text-slate-950 shadow-lg shadow-amber-400/25 transition hover:bg-amber-300"
          >
            Compare Rides Now
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-8 text-center text-sm text-slate-500">
        <p>&copy; {new Date().getFullYear()} RideWise · Built for educational purposes</p>
      </footer>
    </div>
  );
}
