// Bethlehem Wing Tracker V2 - Netlify Function: places.mjs
// Hardened exact-origin guard, strict input validation, minimal Text Search Pro SKU FieldMask,
// and Netlify Durable CDN caching to protect Netlify credits and Google Places Pro quota.

const ALLOWED_ORIGINS = new Set([
  'https://bethlehem-wing-tracker.netlify.app',
  'https://bethlehem-wing-tracker-v2.netlify.app',
  'http://localhost:8888',
  'http://localhost:5173',
  'http://localhost:4173',
  'http://localhost:3000',
  'http://127.0.0.1:8888',
  'http://127.0.0.1:5173',
  'http://127.0.0.1:4173',
]);

export function isAllowedOrigin(req) {
  const origin = (req.headers.get('origin') || '').trim();
  const referer = (req.headers.get('referer') || '').trim();
  const raw = origin || referer;
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return ALLOWED_ORIGINS.has(parsed.origin.toLowerCase());
  } catch {
    return false;
  }
}

export function cleanText(value, maxLen) {
  return String(value || '')
    .replace(/[^a-zA-Z0-9\s.'-]/g, '')
    .trim()
    .slice(0, maxLen);
}

export default async (req) => {
  if (req.method !== 'GET') {
    return Response.json({ ok: false, error: 'GET required' }, { status: 405 });
  }

  if (!isAllowedOrigin(req)) {
    return Response.json({ ok: false, error: 'Forbidden origin' }, { status: 403 });
  }

  const apiKey =
    (typeof Netlify !== 'undefined' && Netlify.env?.get('GOOGLE_PLACES_API_KEY')) ||
    process.env.GOOGLE_PLACES_API_KEY;

  if (!apiKey) {
    return Response.json(
      { ok: false, error: 'Places service unavailable' },
      { status: 503 }
    );
  }

  const url = new URL(req.url);
  const zip = (url.searchParams.get('zip') || '').trim();
  const city = cleanText(url.searchParams.get('city'), 60);
  const state = cleanText(url.searchParams.get('state'), 20);
  const lat = Number.parseFloat(url.searchParams.get('lat') || '');
  const lon = Number.parseFloat(url.searchParams.get('lon') || '');

  if (
    !/^\d{5}$/.test(zip) ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return Response.json(
      { ok: false, error: 'Valid 5-digit US zip, lat, and lon are required' },
      { status: 400 }
    );
  }

  const locationLabel = [city, state, zip].filter(Boolean).join(' ');
  const textQuery = `chicken wings sports bar pub in ${locationLabel}`;

  // Text Search Pro SKU fields only (5,000 free requests/month; avoids Enterprise tier)
  const fieldMask = [
    'places.id',
    'places.displayName',
    'places.formattedAddress',
    'places.addressComponents',
    'places.businessStatus',
    'places.primaryType',
    'places.googleMapsUri',
    'places.location',
  ].join(',');

  try {
    const res = await fetch('https://places.googleapis.com/v1/places:searchText', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': fieldMask,
      },
      body: JSON.stringify({
        textQuery,
        pageSize: 20,
        locationBias: {
          circle: {
            center: { latitude: lat, longitude: lon },
            radius: 10000.0,
          },
        },
      }),
    });

    if (!res.ok) {
      console.error('Google Places upstream error:', res.status);
      return Response.json({ ok: false, error: 'Places lookup failed' }, { status: 502 });
    }

    const data = await res.json();
    const rawPlaces = Array.isArray(data.places) ? data.places : [];
    const today = new Date().toISOString().slice(0, 10);

    const spots = rawPlaces
      .filter((p) => p.businessStatus !== 'CLOSED_PERMANENTLY' && p.displayName?.text)
      .map((p) => {
        const comps = p.addressComponents || [];
        const getComp = (type) =>
          comps.find((c) => Array.isArray(c.types) && c.types.includes(type))?.shortText || '';

        const neighborhood =
          getComp('neighborhood') || getComp('sublocality') || getComp('locality') || city || 'Local';
        const spotCity = getComp('locality') || city;
        const spotState = getComp('administrative_area_level_1') || state;
        const cleanAddr = String(p.formattedAddress || `${spotCity}, ${spotState} ${zip}`).replace(
          /, USA$/i,
          ''
        );

        return {
          id: `gpl-${p.id}`,
          name: p.displayName.text,
          neighborhood,
          address: cleanAddr,
          city: spotCity,
          state: spotState,
          zip,
          lat: p.location?.latitude ?? null,
          lon: p.location?.longitude ?? null,
          mapsUrl: p.googleMapsUri || '',
          orderPrice: null,
          wingCount: null,
          priceSource: 'Google Places',
          styles: ['Bone-In', 'Boneless'],
          sauces: ['Mild', 'Hot', 'BBQ', 'Garlic Parm'],
          wingNightDays: [],
          wingNightDeal: '',
          founderScore: null,
          founderNote: '',
          source: 'google',
          lastUpdated: today,
          baseRatings: { crispiness: 7.5, sauceHeat: 7.5, value: 7.5 },
          reviews: [],
        };
      });

    return Response.json(
      { ok: true, spots },
      {
        status: 200,
        headers: {
          'Cache-Control': 'public, max-age=600',
          'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=86400, stale-while-revalidate=604800',
        },
      }
    );
  } catch (err) {
    console.error('places.mjs error:', err);
    return Response.json({ ok: false, error: 'Failed to query Google Places' }, { status: 500 });
  }
};
