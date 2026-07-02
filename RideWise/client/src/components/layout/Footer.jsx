import { NavLink } from 'react-router-dom';

const footerLinks = [
  { to: '/search', label: 'Search' },
  { to: '/history', label: 'History' },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="flex items-center gap-2 text-lg font-bold text-white">
              <span aria-hidden="true">🚖</span>
              <span>RideWise</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-400">
              Compare fares, ETAs, and ratings across Uber, Ola, and Rapido — then
              get a recommendation that matches your preference.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
              Navigate
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              {footerLinks.map((link) => (
                <li key={link.to}>
                  <NavLink
                    to={link.to}
                    className="transition-colors hover:text-white"
                  >
                    {link.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-white">
              Providers
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li>Uber</li>
              <li>Ola</li>
              <li>Rapido</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} RideWise. All rights reserved.</p>
          <p>Built for educational purposes by Akash B.</p>
        </div>
      </div>
    </footer>
  );
}
