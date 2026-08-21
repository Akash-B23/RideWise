import { formatProviderName, getProviderBookingUrl } from '../../utils/providerLinks';

export function BookRideButton({ provider, className = '' }) {
  const url = getProviderBookingUrl(provider);
  const name = formatProviderName(provider);

  if (!url) {
    return null;
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ||
        'inline-flex min-h-10 items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-sm font-extrabold text-slate-950 transition hover:bg-amber-300'
      }
    >
      Book on {name}
    </a>
  );
}
