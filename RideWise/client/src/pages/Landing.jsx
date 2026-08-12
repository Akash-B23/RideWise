import { Link } from 'react-router-dom';
import { useScrollReveal } from '../hooks/useScrollReveal';

const providers = [
  {
    name: 'Uber',
    icon: 'car',
    badge: 'Recommended for you',
    meta: 'Comfort · 4.8 rating · 2 min away',
    fare: '₹428',
    eta: '5 min ETA',
    tone: 'amber',
  },
  {
    name: 'Ola',
    icon: 'car',
    badge: 'Lowest fare',
    meta: 'Prime Sedan · 4.6 rating · 4 min away',
    fare: '₹382',
    eta: '8 min ETA',
    tone: 'emerald',
  },
  {
    name: 'Rapido',
    icon: 'bike',
    badge: 'Quickest pickup',
    meta: 'Auto · 4.5 rating · 1 min away',
    fare: '₹398',
    eta: '6 min ETA',
    tone: 'cyan',
  },
];

const steps = [
  {
    icon: 'map-pin',
    label: '01 · Set the route',
    title: 'Enter locations',
    description:
      'Tell us where you are and where you need to go. Add the preference that matters today.',
  },
  {
    icon: 'git-compare',
    label: '02 · See the signal',
    title: 'We compare',
    description:
      'RideWise checks fares, ETAs, ratings, and availability across Uber, Ola, and Rapido at once.',
  },
  {
    icon: 'award',
    label: '03 · Make the move',
    title: 'Get your best pick',
    description:
      'See the winner and the reason behind it, so the decision feels yours — not like a black box.',
  },
];

const preferences = [
  {
    label: 'Cheapest',
    weightLabel: '60% fare weight',
    icon: 'badge',
    tone: 'emerald',
    layout: 'bars',
    description: 'When price leads, fare carries the most weight.',
  },
  {
    label: 'Fastest',
    weightLabel: '60% ETA weight',
    icon: 'bolt',
    tone: 'cyan',
    layout: 'gauge',
    description: 'When every minute counts, ETA leads the score.',
  },
  {
    label: 'Balanced',
    weightLabel: '35% fare · 35% ETA',
    icon: 'scale',
    tone: 'amber',
    layout: 'split',
    description: 'A practical middle ground for everyday trips.',
  },
];

const toneClasses = {
  amber: {
    icon: 'border-amber-400/30 bg-amber-400/10 text-amber-300',
    row: 'border-amber-400/45 bg-amber-400/[.08]',
    badge: 'border-amber-400/35 text-amber-300',
    eta: 'text-amber-300',
  },
  emerald: {
    icon: 'border-emerald-400/25 bg-emerald-400/10 text-emerald-300',
    row: 'border-slate-700/80 bg-slate-800/45',
    badge: 'text-emerald-300',
    eta: 'text-slate-300',
  },
  cyan: {
    icon: 'border-cyan-400/25 bg-cyan-400/10 text-cyan-300',
    row: 'border-slate-700/80 bg-slate-800/45',
    badge: 'text-cyan-300',
    eta: 'text-cyan-300',
  },
};

function Icon({ name, className = '' }) {
  return (
    <i
      aria-hidden="true"
      className={`ti ti-${name} inline-flex h-5 w-5 items-center justify-center ${className}`}
    />
  );
}

function ProviderRow({ provider }) {
  const tone = toneClasses[provider.tone];

  return (
    <div
      className={`landing-provider flex items-center gap-3 rounded-lg border px-3 py-3 ${tone.row}`}
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border ${tone.icon}`}
      >
        <Icon name={provider.icon} className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-bold text-white">{provider.name}</p>
          <span
            className={`rounded border px-1.5 py-0.5 text-xs font-bold uppercase tracking-wide ${tone.badge}`}
          >
            {provider.badge}
          </span>
        </div>
        <p className="mt-1 text-xs text-slate-400">{provider.meta}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className="landing-display text-sm font-bold text-white">{provider.fare}</p>
        <p className={`text-xs ${tone.eta}`}>{provider.eta}</p>
      </div>
    </div>
  );
}

function ComparatorPreview() {
  return (
    <div className="landing-hero-enter relative" style={{ '--rw-delay': '300ms' }}>
      <div className="relative overflow-hidden rounded-[0.8rem] border border-slate-700/80 bg-slate-900/90 shadow-rw-panel">
        <div className="flex items-center justify-between border-b border-slate-700/80 px-5 py-4 sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-md border border-amber-400/30 bg-amber-400/10 text-amber-300">
                <Icon name="map-pin" className="h-4 w-4" />
              </span>
              <p className="landing-display text-base font-bold text-white">
                Home <span className="px-1 text-slate-600">→</span> Airport
              </p>
            </div>
            <p className="mt-1 pl-9 text-xs text-slate-400">
              Route snapshot · 12.4 km · updated just now
            </p>
          </div>
          <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
            Live
          </span>
        </div>

        <div className="relative h-[210px] overflow-hidden border-b border-slate-700/70 bg-slate-950">
          <div className="landing-grid pointer-events-none absolute inset-0 opacity-55" aria-hidden="true" />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(251,191,36,.12),transparent_40%)]"
            aria-hidden="true"
          />
          <svg
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
            fill="none"
            preserveAspectRatio="none"
            viewBox="0 0 620 210"
          >
            <path
              d="M70 148 C 160 182, 188 78, 286 106 S 430 86, 548 44"
              stroke="rgba(251,191,36,.15)"
              strokeLinecap="round"
              strokeWidth="9"
            />
            <path
              className="landing-route"
              d="M70 148 C 160 182, 188 78, 286 106 S 430 86, 548 44"
              stroke="#FBBF24"
              strokeLinecap="round"
              strokeWidth="2.5"
            />
          </svg>
          <div className="absolute left-[10%] top-[62%] flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/60 bg-amber-400 text-slate-950">
              <Icon name="home-2" className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-amber-200">Home</span>
          </div>
          <div className="absolute right-[8%] top-[15%] flex items-center gap-2">
            <span className="text-xs font-semibold text-amber-200">Airport</span>
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-amber-300/60 bg-slate-900 text-amber-300">
              <Icon name="plane-arrival" className="h-4 w-4" />
            </span>
          </div>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-md border border-slate-700 bg-slate-900/85 px-3 py-2 text-xs text-slate-300">
            Best match updates as fares move
          </div>
        </div>

        <div className="relative px-4 py-4 sm:px-5">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Three live options
            </p>
            <span className="text-xs text-slate-400">Sorted by Balanced</span>
          </div>
          <div className="space-y-2">
            {providers.map((provider) => (
              <ProviderRow key={provider.name} provider={provider} />
            ))}
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-5 hidden rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 shadow-xl sm:block">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
          Your preference
        </p>
        <p className="mt-1 text-sm font-bold text-amber-300">Balanced · 35 / 35 / 20 / 10</p>
      </div>
    </div>
  );
}

function StepCard({ step, index }) {
  const ref = useScrollReveal();

  return (
    <article
      ref={ref}
      className={`landing-step landing-reveal relative rounded-xl border bg-slate-900/70 p-6 ${
        index === 1 ? 'md:mt-8' : ''
      } ${index === 2 ? 'border-amber-400/25 bg-[linear-gradient(135deg,rgba(251,191,36,.11),rgba(15,23,42,.74)_48%)]' : 'border-slate-800'}`}
      style={{ '--rw-delay': `${index * 120}ms` }}
    >
      <div className="relative z-10 flex items-start gap-4 md:block">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-amber-400/40 bg-amber-400/10 text-amber-300">
          <Icon name={step.icon} className="h-5 w-5" />
        </span>
        <div className="md:mt-7">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-amber-300">
            {step.label}
          </p>
          <h3 className="landing-display mt-2 text-xl font-bold text-white">{step.title}</h3>
          <p className="mt-2 text-base leading-6 text-slate-300">{step.description}</p>
        </div>
      </div>
    </article>
  );
}

function PreferenceModule({ preference, index }) {
  const ref = useScrollReveal();
  const tone = toneClasses[preference.tone];

  return (
    <article
      ref={ref}
      className={`landing-preference landing-reveal rounded-[0.65rem] border bg-slate-950/75 p-5 ${
        preference.tone === 'emerald'
          ? 'border-emerald-400/20'
          : preference.tone === 'cyan'
            ? 'border-cyan-400/20'
            : 'border-amber-400/25 bg-[linear-gradient(110deg,rgba(251,191,36,.09),rgba(2,6,23,.75))]'
      }`}
      style={{ '--rw-delay': `${index * 110}ms` }}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-base font-bold text-white">{preference.label}</p>
          <p className={`mt-1 text-sm font-semibold uppercase tracking-[0.14em] ${tone.eta}`}>
            {preference.weightLabel}
          </p>
        </div>
        <Icon name={preference.icon} className={`h-5 w-5 ${tone.eta}`} />
      </div>

      {preference.layout === 'bars' && (
        <div className="mt-5 space-y-2 text-xs text-slate-400">
          <div className="flex items-center justify-between">
            <span>Fare</span>
            <span className="text-emerald-300">60</span>
          </div>
          <div className="h-1.5 bg-slate-800">
            <span className="landing-bar-fill block h-full w-[60%] bg-emerald-400" style={{ '--rw-delay': '180ms' }} />
          </div>
          <div className="flex items-center justify-between">
            <span>Other signals</span>
            <span>40</span>
          </div>
          <div className="h-1.5 bg-slate-800">
            <span className="landing-bar-fill block h-full w-[40%] bg-slate-600" style={{ '--rw-delay': '260ms' }} />
          </div>
        </div>
      )}

      {preference.layout === 'gauge' && (
        <div className="mt-5 flex items-center gap-3">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full border-4 border-slate-800 border-r-cyan-300 border-t-cyan-300">
            <span className="text-sm font-bold text-cyan-300">60%</span>
          </div>
          <p className="text-sm leading-5 text-slate-300">{preference.description}</p>
        </div>
      )}

      {preference.layout === 'split' && (
        <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-slate-400">
          {['Fare', 'ETA'].map((label) => (
            <div key={label}>
              <div className="h-1.5 bg-slate-800">
                <span className="landing-bar-fill block h-full w-[35%] bg-amber-400" style={{ '--rw-delay': '320ms' }} />
              </div>
              <p className="mt-2">{label}</p>
            </div>
          ))}
        </div>
      )}
    </article>
  );
}

function ScoringPanel() {
  const ref = useScrollReveal();

  return (
    <div ref={ref} className="landing-reveal relative overflow-hidden rounded-xl border border-slate-700/80 bg-slate-950/80 p-6 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-slate-400">The scoring model</p>
        <span className="rounded border border-emerald-400/25 bg-emerald-400/10 px-2 py-1 text-xs font-semibold text-emerald-300">
          Transparent by design
        </span>
      </div>
      <div className="mt-8 overflow-x-auto border-l-2 border-amber-400/50 py-4 pl-5">
        <p className="whitespace-nowrap font-mono text-sm leading-7 text-slate-200 sm:text-base">
          Score = <span className="text-amber-300">(w₁ × Fare)</span> + <span className="text-cyan-300">(w₂ × ETA)</span>
        </p>
        <p className="whitespace-nowrap font-mono text-sm leading-7 text-slate-200 sm:text-base">
          + <span className="text-emerald-300">(w₃ × Availability)</span> + <span className="text-indigo-300">(w₄ × Rating)</span>
        </p>
      </div>
      <div className="mt-7 grid grid-cols-2 gap-4 text-sm">
        <div className="border-l-2 border-amber-400 pl-3">
          <p className="font-semibold text-slate-200">Preference-led</p>
          <p className="mt-1 text-slate-400">Weights change with you.</p>
        </div>
        <div className="border-l-2 border-emerald-400 pl-3">
          <p className="font-semibold text-slate-200">Explainable</p>
          <p className="mt-1 text-slate-400">Every pick has a reason.</p>
        </div>
      </div>
    </div>
  );
}

export function Landing() {
  return (
    <div className="landing-page min-h-screen overflow-hidden">
      <section className="relative min-h-[760px] border-b border-slate-800/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_76%_34%,rgba(251,191,36,.15),transparent_27%),radial-gradient(circle_at_15%_68%,rgba(34,211,238,.08),transparent_30%)]"
        />
        <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-x-0 top-0 h-[600px] opacity-50" />

        <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-6 py-5 lg:px-10">
          <Link to="/" className="flex items-center gap-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-[0.55rem] border border-amber-400/40 bg-amber-400/10 text-amber-300">
              <Icon name="route" className="h-5 w-5" />
            </span>
            <span>
              <span className="landing-display block text-sm font-extrabold tracking-tight">RideWise</span>
              <span className="block text-xs font-medium uppercase tracking-[0.18em] text-slate-400">Compare with clarity</span>
            </span>
          </Link>
          <div className="flex items-center gap-4">
            <span className="hidden items-center gap-2 text-sm text-slate-300 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Live provider data
            </span>
            <Link
              to="/search"
              className="flex min-h-11 items-center rounded-[0.55rem] border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-200 transition hover:border-amber-400/60 hover:text-amber-300"
            >
              Compare rides <span className="ml-1 text-amber-300">↗</span>
            </Link>
          </div>
        </header>

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-6 pb-20 pt-16 lg:grid-cols-[.86fr_1.14fr] lg:gap-20 lg:px-10 lg:pb-24 lg:pt-20">
          <div className="max-w-2xl">
            <div className="landing-hero-enter inline-flex items-center gap-2 rounded-[0.55rem] border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-sm font-semibold text-amber-300" style={{ '--rw-delay': '80ms' }}>
              <span className="flex h-6 w-6 items-center justify-center rounded-md border border-amber-300/40 bg-amber-300/10">
                <Icon name="route" className="h-4 w-4" />
              </span>
              One search. Three providers. A clearer choice.
            </div>
            <h1 className="landing-display landing-hero-enter mt-7 max-w-xl text-5xl font-extrabold leading-[1.02] tracking-[-.055em] text-white sm:text-7xl" style={{ '--rw-delay': '180ms' }}>
              Compare rides.
              <span className="mt-2 block text-amber-400">Pick the smart one.</span>
            </h1>
            <p className="landing-hero-enter mt-7 max-w-lg text-lg leading-7 text-slate-300 sm:text-xl" style={{ '--rw-delay': '300ms' }}>
              RideWise puts Uber, Ola, and Rapido side by side — fares, ETAs, ratings, and availability in one calm view.
            </p>
            <div className="landing-hero-enter mt-9 flex flex-wrap items-center gap-4" style={{ '--rw-delay': '420ms' }}>
              <Link
                to="/search"
                className="group inline-flex items-center gap-3 rounded-[0.6rem] bg-amber-400 px-5 py-3.5 text-base font-bold text-slate-950 shadow-rw-cta transition hover:scale-[1.03] hover:bg-amber-300 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                Compare Rides Now <span className="transition-transform group-hover:translate-x-1">→</span>
              </Link>
              <span className="text-sm text-slate-400">No sign-up required · Free to use</span>
            </div>
            <div className="landing-hero-enter mt-12 flex items-center gap-3 border-l border-amber-400/50 pl-4 text-sm leading-5 text-slate-300" style={{ '--rw-delay': '540ms' }}>
              <span className="font-semibold text-slate-100">Built for the choice in between.</span>
              <span className="hidden text-slate-500 sm:inline">•</span>
              <span className="hidden sm:inline">Cheapest, fastest, or balanced — you decide.</span>
            </div>
          </div>

          <ComparatorPreview />
        </div>
      </section>

      <section id="how-it-works" className="relative border-b border-slate-800/80 bg-slate-950 px-6 py-24 lg:px-10 lg:py-32">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">From route to right choice</p>
              <h2 className="landing-display mt-4 text-3xl font-extrabold tracking-[-.04em] text-white sm:text-5xl">Three steps. Zero app hopping.</h2>
            </div>
            <p className="max-w-sm text-base leading-6 text-slate-300">One focused flow turns a messy decision into a clear next move.</p>
          </div>
          <div className="relative mt-16 grid gap-8 md:grid-cols-3 md:gap-6">
            <div aria-hidden="true" className="pointer-events-none absolute left-[13%] right-[13%] top-9 hidden border-t border-dashed border-amber-400/50 md:block" />
            <div aria-hidden="true" className="pointer-events-none absolute bottom-12 left-9 top-10 border-l border-dashed border-amber-400/40 md:hidden" />
            {steps.map((step, index) => <StepCard key={step.title} step={step} index={index} />)}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden border-b border-slate-800/80 bg-slate-900/65 px-6 py-24 lg:px-10 lg:py-32">
        <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-x-0 bottom-0 h-[520px] opacity-45" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full border border-amber-400/10" />
        <div className="relative mx-auto max-w-5xl">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">Why RideWise</p>
            <h2 className="landing-display mt-4 text-3xl font-extrabold tracking-[-.04em] text-white sm:text-5xl">A recommendation engine that shows its work.</h2>
            <p className="mt-5 text-lg leading-7 text-slate-300">Choose what matters. Our scoring engine weights every option around that preference, then explains the recommendation in plain language.</p>
          </div>
          <div className="mt-14 grid gap-5 lg:grid-cols-[1.05fr_.95fr] lg:items-stretch">
            <ScoringPanel />
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {preferences.map((preference, index) => <PreferenceModule key={preference.label} preference={preference} index={index} />)}
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 py-20 lg:px-10 lg:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-xl border border-slate-700/80 bg-slate-900 px-6 py-12 sm:px-10 lg:px-14 lg:py-14">
          <div aria-hidden="true" className="pointer-events-none absolute right-0 top-0 h-full w-1/2 bg-[radial-gradient(circle_at_70%_40%,rgba(251,191,36,.16),transparent_52%)]" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-300">Your next ride, less guesswork</p>
              <h2 className="landing-display mt-3 text-3xl font-extrabold tracking-[-.04em] text-white sm:text-4xl">Ready to find your best ride?</h2>
              <p className="mt-3 max-w-xl text-base leading-6 text-slate-300">Enter your route and let RideWise do the comparing — you keep the final say.</p>
            </div>
            <Link
              to="/search"
              className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-3 rounded-[0.6rem] bg-amber-400 px-5 py-3.5 text-base font-bold text-slate-950 transition hover:scale-[1.03] hover:bg-amber-300 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900"
            >
              Compare Rides Now <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-800/80 px-6 py-7 lg:px-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} RideWise · Built for clearer choices</p>
          <p>Fares and ETAs are estimates · Always verify before booking</p>
        </div>
      </footer>
    </div>
  );
}
