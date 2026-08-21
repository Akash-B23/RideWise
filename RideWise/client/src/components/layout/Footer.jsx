import { NavLink } from 'react-router-dom';

const footerLinks = [
  { to: '/search', label: 'Search' },
  { to: '/history', label: 'History' },
  { to: '/evaluation', label: 'Project evaluation' },
];

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <p className="landing-display text-base font-extrabold text-white">RideWise</p>
          <p className="mt-1 text-xs text-slate-500">
            Compare Uber, Ola, and Rapido for Chennai routes.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {footerLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className="transition-colors hover:text-white">
              {link.label}
            </NavLink>
          ))}
        </div>
        <p className="text-xs text-slate-500">© {new Date().getFullYear()} · Educational project</p>
      </div>
    </footer>
  );
}
