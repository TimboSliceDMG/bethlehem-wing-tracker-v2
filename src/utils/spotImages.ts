import type { WingSpot } from '../types/wing';

const BASE = import.meta.env.BASE_URL;

// Bespoke, spot-specific custom food photography for each curated Bethlehem spot
const CUSTOM_SPOT_IMAGES: Record<string, string> = {
  'b-1': `${BASE}assets/spots/b-1.jpg`,
  'b-2': `${BASE}assets/spots/b-2.jpg`,
  'b-3': `${BASE}assets/spots/b-3.jpg`,
  'b-4': `${BASE}assets/spots/b-4.jpg`,
  'b-5': `${BASE}assets/spots/b-5.jpg`,
  'b-6': `${BASE}assets/spots/b-6.jpg`,
  'b-7': `${BASE}assets/spots/b-7.jpg`,
  'b-8': `${BASE}assets/spots/b-8.jpg`,
  'b-9': `${BASE}assets/spots/b-9.jpg`,
  'b-10': `${BASE}assets/spots/b-10.jpg`,
  'b-11': `${BASE}assets/spots/b-11.jpg`,
  'b-12': `${BASE}assets/spots/b-12.jpg`,
  'b-13': `${BASE}assets/spots/b-13.jpg`,
  'b-14': `${BASE}assets/spots/b-14.jpg`,
  'b-15': `${BASE}assets/spots/b-15.jpg`,
  'b-16': `${BASE}assets/spots/b-16.jpg`,
  'b-17': `${BASE}assets/spots/b-17.jpg`,
};

const FALLBACK_GRILL_POOL = [
  CUSTOM_SPOT_IMAGES['b-12'],
  CUSTOM_SPOT_IMAGES['b-6'],
  CUSTOM_SPOT_IMAGES['b-7'],
];

const FALLBACK_ALL_POOL = Object.values(CUSTOM_SPOT_IMAGES);

function hashString(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

export function getSpotImageUrl(spot: WingSpot): string {
  const direct = CUSTOM_SPOT_IMAGES[spot.id];
  if (direct) return direct;

  // Fallback for dynamically discovered US ZIP spots or custom Dev Panel entries
  const hash = hashString(`${spot.id}:${spot.name}:${spot.zip}:${spot.city}`);
  if (spot.styles.includes('Char-Grilled') || spot.styles.includes('Smoked')) {
    return FALLBACK_GRILL_POOL[hash % FALLBACK_GRILL_POOL.length];
  }
  return FALLBACK_ALL_POOL[hash % FALLBACK_ALL_POOL.length];
}
