const PROVIDER_BOOKING_URLS = {
  uber: 'https://www.uber.com/in/en/',
  ola: 'https://www.olacabs.com/',
  rapido: 'https://www.rapido.bike/',
};

export function getProviderBookingUrl(provider) {
  const key = String(provider || '').toLowerCase();
  return PROVIDER_BOOKING_URLS[key] || null;
}

export function formatProviderName(provider) {
  const name = String(provider || '');
  if (!name) return 'provider';
  return name.charAt(0).toUpperCase() + name.slice(1);
}
