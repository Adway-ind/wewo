/*
 * Google structured data (JSON-LD) for WEWO as a local business.
 * Plain functions with no browser code: the server imports this file too (server/services/seo.js),
 * so the HTML it sends and the page in the browser describe the business the same way.
 */

/** business: Admin › Settings › Business details; pin: { shopLat, shopLng }; origin: e.g. https://wewofoods.com */
export function orgLd(business = {}, pin = {}, origin = '') {
  const pincode = String(business.address || '').match(/\b\d{6}\b/)?.[0];
  const digits = String(business.phone || '').replace(/\D/g, '').slice(-10);
  const lat = Number(pin.shopLat);
  const lng = Number(pin.shopLng);
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': `${origin}/#business`,
    name: 'WEWO Foods',
    alternateName: 'Wheat Wonder Foods',
    description: 'WEWO Foods makes Chapathi, Poori, Porotta and Bhatura in Kattappana, Idukki, Kerala, for homes, shops and businesses.',
    url: `${origin}/`,
    logo: `${origin}/brand/wewo-logo.webp`,
    image: `${origin}/brand/og-image.jpg`,
    telephone: digits.length === 10 ? `+91${digits}` : undefined,
    email: business.email || undefined,
    address: {
      '@type': 'PostalAddress',
      streetAddress: business.address || undefined,
      addressLocality: 'Kattappana',
      addressRegion: 'Kerala',
      postalCode: pincode,
      addressCountry: 'IN',
    },
    geo: pin.shopLat && pin.shopLng && Number.isFinite(lat) && Number.isFinite(lng) ? { '@type': 'GeoCoordinates', latitude: lat, longitude: lng } : undefined,
    areaServed: { '@type': 'AdministrativeArea', name: 'Idukki, Kerala' },
    knowsAbout: ['Chapathi', 'Poori', 'Porotta', 'Bhatura'],
  };
}

export const websiteLd = (origin = '') => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${origin}/#website`,
  name: 'WEWO Foods',
  url: `${origin}/`,
  publisher: { '@id': `${origin}/#business` },
  inLanguage: 'en-IN',
});
