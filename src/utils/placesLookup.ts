import type { LocationInfo, WingSpot } from '../types/wing';

interface RawOsmElement {
  id: string | number;
  lat?: number | null;
  lon?: number | null;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string>;
}

interface ZippopotamResponse {
  places?: Array<{
    latitude?: string;
    longitude?: string;
    'place name'?: string;
    'state abbreviation'?: string;
  }>;
}

interface GooglePlacesProxyResponse {
  ok?: boolean;
  spots?: unknown;
}

interface PhotonProperties {
  name?: string;
  osm_id?: string | number;
  osm_value?: string;
  housenumber?: string;
  street?: string;
  city?: string;
  state?: string;
  postcode?: string;
  district?: string;
  locality?: string;
}

interface PhotonResponse {
  features?: Array<{
    properties?: PhotonProperties;
    geometry?: { coordinates?: unknown[] };
  }>;
}

interface OverpassResponse {
  elements?: RawOsmElement[];
}

interface NominatimItem {
  osm_id?: string | number;
  place_id?: string | number;
  lat?: string;
  lon?: string;
  name?: string;
  display_name?: string;
  type?: string;
  address?: Record<string, string | undefined>;
}

export interface DiscoveryResult {
  spots: WingSpot[];
  sourceLabel:
    | 'Google Places'
    | 'OpenStreetMap (Photon)'
    | 'OpenStreetMap (Overpass)'
    | 'OpenStreetMap (Nominatim)'
    | 'None';
}

const EXCLUDE_RE =
  /\b(coffee|starbucks|dunkin|bakery|donut|ice cream|gelato|sushi|ramen|boba|tea house|smoothie|juice)\b/i;
const WING_RE = /\b(wing|buffalo|chicken|wingstop|wild wings)\b/i;
const PUB_RE =
  /\b(pub|tavern|sports bar|grille|grill|ale house|brewhouse|brewery|taproom|pizza|pizzeria|bar)\b/i;

const FAST_OVERPASS_MIRRORS = [
  'https://overpass.private.coffee/api/interpreter',
  'https://overpass-api.de/api/interpreter',
];

async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 4500
): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    window.clearTimeout(timer);
  }
}

function shouldTryNetlifyProxy(): boolean {
  if (typeof window === 'undefined') return false;
  const { hostname, port } = window.location;
  // Only call Netlify Functions when hosted on Netlify or running `netlify dev` (port 8888)
  if (hostname.endsWith('.netlify.app')) return true;
  return port === '8888';
}

export async function lookupZipLocation(zip: string): Promise<LocationInfo | null> {
  try {
    const res = await fetchWithTimeout(
      `https://api.zippopotam.us/us/${encodeURIComponent(zip)}`,
      {},
      5000
    );
    if (!res.ok) return null;
    const data = (await res.json()) as ZippopotamResponse;
    const place = data?.places?.[0];
    if (!place || !place.latitude || !place.longitude) return null;
    const lat = Number.parseFloat(place.latitude);
    const lon = Number.parseFloat(place.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
    return {
      zip,
      city: String(place['place name'] || ''),
      state: String(place['state abbreviation'] || ''),
      lat,
      lon,
    };
  } catch {
    return null;
  }
}

async function fetchGooglePlacesProxy(loc: LocationInfo): Promise<WingSpot[]> {
  if (!shouldTryNetlifyProxy()) return [];
  try {
    const qs = new URLSearchParams({
      zip: loc.zip,
      city: loc.city,
      state: loc.state,
      lat: String(loc.lat),
      lon: String(loc.lon),
    });
    const res = await fetchWithTimeout(`/.netlify/functions/places?${qs}`, {}, 5500);
    if (!res.ok) return [];
    const json = (await res.json()) as GooglePlacesProxyResponse;
    return json.ok && Array.isArray(json.spots) ? (json.spots as WingSpot[]) : [];
  } catch {
    return [];
  }
}

async function fetchPhotonElements(loc: LocationInfo): Promise<RawOsmElement[]> {
  const urls = [
    `https://photon.komoot.io/reverse?lat=${loc.lat}&lon=${loc.lon}&radius=12&osm_tag=amenity:restaurant&limit=25`,
    `https://photon.komoot.io/reverse?lat=${loc.lat}&lon=${loc.lon}&radius=12&osm_tag=amenity:pub&limit=15`,
    `https://photon.komoot.io/reverse?lat=${loc.lat}&lon=${loc.lon}&radius=12&osm_tag=amenity:bar&limit=15`,
  ];
  const results: RawOsmElement[] = [];

  await Promise.all(
    urls.map(async (u) => {
      try {
        const res = await fetchWithTimeout(u, {}, 4000);
        if (!res.ok) return;
        const json = (await res.json()) as PhotonResponse;
        const features = Array.isArray(json.features) ? json.features : [];
        for (const f of features) {
          const p = f?.properties || {};
          if (!p.name) continue;
          const coords = Array.isArray(f?.geometry?.coordinates) ? f.geometry.coordinates : [];
          results.push({
            id: p.osm_id || `${p.name}-${p.postcode || loc.zip}`,
            lat: typeof coords[1] === 'number' ? coords[1] : null,
            lon: typeof coords[0] === 'number' ? coords[0] : null,
            tags: {
              name: String(p.name),
              amenity: String(p.osm_value || 'restaurant'),
              'addr:housenumber': String(p.housenumber || ''),
              'addr:street': String(p.street || ''),
              'addr:city': String(p.city || loc.city),
              'addr:state': String(p.state || loc.state),
              'addr:postcode': String(p.postcode || loc.zip),
              'addr:suburb': String(p.district || p.locality || loc.city),
            },
          });
        }
      } catch {
        // Ignore individual Photon query failure
      }
    })
  );

  return results;
}

async function fetchSingleOverpassMirror(
  endpoint: string,
  loc: LocationInfo
): Promise<RawOsmElement[]> {
  const query = `[out:json][timeout:6];nwr["amenity"~"restaurant|pub|bar|fast_food"](around:10000,${loc.lat},${loc.lon});out center 80;`;
  const res = await fetchWithTimeout(
    endpoint,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`,
    },
    4200
  );
  if (!res.ok) throw new Error('Overpass HTTP error');
  const json = (await res.json()) as OverpassResponse;
  if (!Array.isArray(json.elements) || json.elements.length === 0) {
    throw new Error('Overpass empty');
  }
  return json.elements;
}

async function fetchNominatimElements(loc: LocationInfo): Promise<RawOsmElement[]> {
  try {
    const q = encodeURIComponent(`wings pub bar restaurant ${loc.city} ${loc.state} ${loc.zip}`);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${q}&countrycodes=us&addressdetails=1&limit=25`;
    const res = await fetchWithTimeout(url, {}, 5000);
    if (!res.ok) return [];
    const rawItems = await res.json();
    if (!Array.isArray(rawItems)) return [];
    const items = rawItems as NominatimItem[];

    return items
      .map((it): RawOsmElement | null => {
        const a = it?.address || {};
        const name = String(it?.name || String(it?.display_name || '').split(',')[0] || '').trim();
        if (!name) return null;
        return {
          id: it.osm_id ?? it.place_id ?? name,
          lat: it.lat ? Number.parseFloat(it.lat) : null,
          lon: it.lon ? Number.parseFloat(it.lon) : null,
          tags: {
            name,
            amenity: String(it.type || 'restaurant'),
            'addr:housenumber': String(a.house_number || ''),
            'addr:street': String(a.road || ''),
            'addr:city': String(a.city || a.town || a.village || loc.city),
            'addr:state': loc.state,
            'addr:postcode': String(a.postcode || loc.zip),
            'addr:suburb': String(a.suburb || a.town || loc.city),
          },
        };
      })
      .filter((x): x is RawOsmElement => x !== null);
  } catch {
    return [];
  }
}

function distanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function rankAndMapOsmElements(
  elements: RawOsmElement[],
  loc: LocationInfo,
  priceSource: string
): WingSpot[] {
  const seen = new Set<string>();
  const scored: Array<{ rank: number; spot: WingSpot }> = [];
  const today = new Date().toISOString().slice(0, 10);

  for (const el of elements) {
    const tags = el.tags || {};
    const name = String(tags.name || '').trim();
    if (!name) continue;

    const norm = name.toLowerCase();
    if (seen.has(norm)) continue;

    const cuisine = String(tags.cuisine || '').toLowerCase();
    const amenity = String(tags.amenity || '').toLowerCase();
    const hay = `${name} ${cuisine} ${amenity}`;

    if (EXCLUDE_RE.test(hay) && !WING_RE.test(hay) && !PUB_RE.test(name)) continue;

    let rank = 1;
    if (WING_RE.test(hay)) rank = 10;
    else if (amenity === 'pub' || amenity === 'bar' || PUB_RE.test(hay)) rank = 6;
    else if (cuisine.includes('american') || cuisine.includes('pizza') || cuisine.includes('burger')) {
      rank = 4;
    } else if (amenity === 'restaurant') rank = 2;

    seen.add(norm);

    const street = [tags['addr:housenumber'], tags['addr:street']].filter(Boolean).join(' ');
    const city = tags['addr:city'] || loc.city;
    const state = tags['addr:state'] || loc.state;
    const zip = String(tags['addr:postcode'] || loc.zip).slice(0, 5);
    const fullAddr = street ? `${street}, ${city}, ${state} ${zip}` : `${city}, ${state} ${zip}`;
    const lat = el.lat ?? el.center?.lat ?? null;
    const lon = el.lon ?? el.center?.lon ?? null;

    // Reject outlier GPS pins that fall > 22 km outside the searched ZIP center
    if (lat !== null && lon !== null && distanceKm(loc.lat, loc.lon, lat, lon) > 22) {
      continue;
    }

    scored.push({
      rank,
      spot: {
        id: `osm-${el.id}`,
        name,
        neighborhood: tags['addr:suburb'] || city,
        address: fullAddr,
        city,
        state,
        zip: loc.zip,
        lat,
        lon,
        mapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name} ${fullAddr}`)}`,
        orderPrice: null,
        wingCount: null,
        priceSource,
        styles: ['Bone-In', 'Boneless'],
        sauces: ['Mild', 'Hot', 'BBQ', 'Garlic Parm'],
        wingNightDays: [],
        wingNightDeal: '',
        founderScore: null,
        founderNote: '',
        source: 'osm',
        lastUpdated: today,
        baseRatings: { crispiness: 7.5, sauceHeat: 7.5, value: 7.5 },
        reviews: [],
      },
    });
  }

  scored.sort((a, b) => b.rank - a.rank || a.spot.name.localeCompare(b.spot.name));
  return scored.slice(0, 25).map((item) => item.spot);
}

export async function discoverSpotsForLocation(
  loc: LocationInfo,
  onProgress?: (msg: string) => void
): Promise<DiscoveryResult> {
  if (shouldTryNetlifyProxy()) {
    onProgress?.(`Checking Google Places for ${loc.city}, ${loc.state} (${loc.zip})...`);
    const gSpots = await fetchGooglePlacesProxy(loc);
    if (gSpots.length > 0) {
      return { spots: gSpots, sourceLabel: 'Google Places' };
    }
  }

  onProgress?.(`Finding wing spots near ${loc.city}, ${loc.state} (${loc.zip})...`);

  // Race Photon and fast Overpass mirrors in parallel so the fastest source wins (~0.5-1.5s)
  const photonRace: Promise<DiscoveryResult> = fetchPhotonElements(loc).then((els) => {
    const mapped = rankAndMapOsmElements(els, loc, 'OpenStreetMap');
    if (mapped.length === 0) throw new Error('Photon empty');
    return { spots: mapped, sourceLabel: 'OpenStreetMap (Photon)' };
  });

  const overpassRaces: Promise<DiscoveryResult>[] = FAST_OVERPASS_MIRRORS.map((ep) =>
    fetchSingleOverpassMirror(ep, loc).then((els) => {
      const mapped = rankAndMapOsmElements(els, loc, 'OpenStreetMap');
      if (mapped.length === 0) throw new Error('Overpass empty');
      return { spots: mapped, sourceLabel: 'OpenStreetMap (Overpass)' };
    })
  );

  try {
    return await Promise.any([photonRace, ...overpassRaces]);
  } catch {
    // Fall back to Nominatim only if all parallel sources returned empty/timed out
  }

  onProgress?.(`Checking backup directory for ${loc.city}, ${loc.state}...`);
  const nominatimEls = await fetchNominatimElements(loc);
  if (nominatimEls.length > 0) {
    const mapped = rankAndMapOsmElements(nominatimEls, loc, 'OpenStreetMap');
    if (mapped.length > 0) {
      return { spots: mapped, sourceLabel: 'OpenStreetMap (Nominatim)' };
    }
  }

  return { spots: [], sourceLabel: 'None' };
}
