import { describe, expect, it } from 'vitest';
import type { WingSpot } from '../types/wing';
import { getAggregateRatings, getPricePerWing, isValidUsZip } from './scoring';
// @ts-expect-error Netlify function ESM module without .d.ts
import placesHandler, { cleanText, isAllowedOrigin as isPlacesOriginAllowed } from '../../netlify/functions/places.mjs';
// @ts-expect-error Netlify function ESM module without .d.ts
import enrichHandler, { cleanStr, extractJson, normalizeDays } from '../../netlify/functions/enrich.mjs';

function createSpot(overrides: Partial<WingSpot> = {}): WingSpot {
  return {
    id: 'spot-1',
    name: 'Test Wing Pub',
    neighborhood: 'Downtown',
    address: '123 Main St, Bethlehem, PA 18018',
    city: 'Bethlehem',
    state: 'PA',
    zip: '18018',
    lat: 40.6259,
    lon: -75.3705,
    mapsUrl: 'https://maps.google.com/?q=test',
    orderPrice: 15.0,
    wingCount: 10,
    priceSource: 'Menu',
    styles: ['Bone-In'],
    sauces: ['Hot', 'Garlic Parm'],
    wingNightDays: ['Wed'],
    wingNightDeal: '$0.75 wings',
    founderScore: 9.0,
    founderNote: 'Great crisp.',
    source: 'curated',
    lastUpdated: '2026-12-20',
    baseRatings: { crispiness: 9.0, sauceHeat: 8.0, value: 7.0 },
    reviews: [],
    ...overrides,
  };
}

describe('Bethlehem Wing Tracker V2', () => {
  describe('3-Pillar Weighted Wing Score', () => {
    it('computes 40% crispiness, 35% sauceHeat, 25% value with baseline weight 2', () => {
      const spot = createSpot({
        baseRatings: { crispiness: 9.0, sauceHeat: 8.0, value: 7.0 },
        reviews: [],
      });

      const agg = getAggregateRatings(spot);
      expect(agg.crispiness).toBe(9.0);
      expect(agg.sauceHeat).toBe(8.0);
      expect(agg.value).toBe(7.0);
      // 9.0*0.40 + 8.0*0.35 + 7.0*0.25 = 3.6 + 2.8 + 1.75 = 8.15 -> 8.2
      expect(agg.overall).toBe(8.2);
    });

    it('blends community reviews with baseline weight 2', () => {
      const spot = createSpot({
        baseRatings: { crispiness: 8.0, sauceHeat: 8.0, value: 8.0 },
        reviews: [
          {
            id: 'r1',
            spotId: 'spot-1',
            author: 'Alex',
            crispiness: 10.0,
            sauceHeat: 6.0,
            value: 10.0,
            heatLevel: 3,
            favoriteSauce: 'Hot',
            style: 'Bone-In',
            note: 'Super crispy',
            createdAt: '2026-12-20',
          },
          {
            id: 'r2',
            spotId: 'spot-1',
            author: 'Sam',
            crispiness: 10.0,
            sauceHeat: 6.0,
            value: 10.0,
            heatLevel: 2,
            favoriteSauce: 'Mild',
            style: 'Bone-In',
            note: 'Solid value',
            createdAt: '2026-12-21',
          },
        ],
      });

      // (8*2 + 10 + 10) / 4 = 9.0 crispiness
      // (8*2 + 6 + 6) / 4 = 7.0 sauceHeat
      // (8*2 + 10 + 10) / 4 = 9.0 value
      // overall = 9.0*0.4 + 7.0*0.35 + 9.0*0.25 = 3.6 + 2.45 + 2.25 = 8.3
      const agg = getAggregateRatings(spot);
      expect(agg.crispiness).toBe(9.0);
      expect(agg.sauceHeat).toBe(7.0);
      expect(agg.value).toBe(9.0);
      expect(agg.overall).toBe(8.3);
    });

    it('calculates price per wing and handles missing or zero wing counts safely', () => {
      expect(getPricePerWing(createSpot({ orderPrice: 15, wingCount: 10 }))).toBe(1.5);
      expect(getPricePerWing(createSpot({ orderPrice: null, wingCount: 10 }))).toBeNull();
      expect(getPricePerWing(createSpot({ orderPrice: 15, wingCount: 0 }))).toBeNull();
    });
  });

  describe('US ZIP Code Validation', () => {
    it('accepts valid 5-digit US ZIP codes with optional whitespace', () => {
      expect(isValidUsZip('18018')).toBe(true);
      expect(isValidUsZip(' 18015 ')).toBe(true);
      expect(isValidUsZip('00501')).toBe(true);
    });

    it('rejects invalid ZIP formats', () => {
      expect(isValidUsZip('1801')).toBe(false);
      expect(isValidUsZip('18018-1234')).toBe(false);
      expect(isValidUsZip('1801a')).toBe(false);
      expect(isValidUsZip('')).toBe(false);
    });
  });

  describe('Netlify Function Input Sanitization & Guards', () => {
    it('strips unsafe characters and enforces max length in places.mjs cleanText', () => {
      expect(cleanText('Bethlehem<script>alert(1)</script>', 25)).toBe('Bethlehemscriptalert1scri');
      expect(cleanText("St. Mary's - PA!", 60)).toBe("St. Mary's - PA");
    });

    it('strips control newlines and normalizes days in enrich.mjs helpers', () => {
      expect(cleanStr('Wing\r\nNight\tSpecial', 40)).toBe('Wing Night Special');
      expect(normalizeDays(['Wednesday', 'wed', 'Thur', 'invalid', 'FRI'])).toEqual([
        'Wed',
        'Thu',
        'Fri',
      ]);
      expect(extractJson('```json\n{"orderPrice": 14.5}\n```')).toEqual({ orderPrice: 14.5 });
      expect(extractJson('not json at all')).toBeNull();
    });

    it('enforces exact origin whitelist on Netlify functions', () => {
      const allowedReq = new Request('https://bethlehem-wing-tracker-v2.netlify.app/.netlify/functions/places', {
        headers: { origin: 'https://bethlehem-wing-tracker-v2.netlify.app' },
      });
      const evilReq = new Request('https://bethlehem-wing-tracker-v2.netlify.app/.netlify/functions/places', {
        headers: { origin: 'https://bethlehem-wing-tracker-v2.netlify.app.evil.com' },
      });

      expect(isPlacesOriginAllowed(allowedReq)).toBe(true);
      expect(isPlacesOriginAllowed(evilReq)).toBe(false);
    });

    it('returns 405 on wrong HTTP method and 403 on forbidden origin', async () => {
      const wrongMethod = new Request('http://localhost:8888/.netlify/functions/places', {
        method: 'POST',
        headers: { origin: 'http://localhost:8888' },
      });
      const res405 = await placesHandler(wrongMethod);
      expect(res405.status).toBe(405);

      const badOrigin = new Request('http://localhost:8888/.netlify/functions/enrich', {
        method: 'POST',
        headers: { origin: 'https://unauthorized.example.com' },
      });
      const res403 = await enrichHandler(badOrigin);
      expect(res403.status).toBe(403);
    });
  });
});
