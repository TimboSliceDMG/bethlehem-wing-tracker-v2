// Bethlehem Wing Tracker V2 - Netlify Function: enrich.mjs
// Hardened exact-origin guard, header-based Gemini API key, timing-safe admin PIN,
// whitelisted payload, and sanitized error responses.

import crypto from 'node:crypto';

const VALID_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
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

function getEnv(name) {
  return (typeof Netlify !== 'undefined' && Netlify.env?.get(name)) || process.env[name] || '';
}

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

function safeEqual(a, b) {
  if (!a || !b) return false;
  const bufA = Buffer.from(String(a), 'utf8');
  const bufB = Buffer.from(String(b), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function cleanStr(val, maxLen) {
  return String(val || '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function extractJson(text) {
  if (!text) return null;
  const cleaned = String(text).replace(/```json|```/gi, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

export function normalizeDays(arr) {
  if (!Array.isArray(arr)) return [];
  const map = {
    sun: 'Sun', sunday: 'Sun',
    mon: 'Mon', monday: 'Mon',
    tue: 'Tue', tues: 'Tue', tuesday: 'Tue',
    wed: 'Wed', wednesday: 'Wed',
    thu: 'Thu', thur: 'Thu', thurs: 'Thu', thursday: 'Thu',
    fri: 'Fri', friday: 'Fri',
    sat: 'Sat', saturday: 'Sat',
  };
  const out = [];
  for (const item of arr) {
    const key = String(item || '').trim().toLowerCase();
    const norm = map[key];
    if (norm && VALID_DAYS.includes(norm) && !out.includes(norm)) out.push(norm);
  }
  return out;
}

export default async (req) => {
  if (req.method !== 'POST') {
    return Response.json({ ok: false, error: 'POST required' }, { status: 405 });
  }

  if (!isAllowedOrigin(req)) {
    return Response.json({ ok: false, error: 'Forbidden origin' }, { status: 403 });
  }

  const apiKey = getEnv('GEMINI_API_KEY');
  if (!apiKey) {
    return Response.json(
      { ok: false, error: 'Menu enrichment temporarily unavailable' },
      { status: 503 }
    );
  }

  let body = {};
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const rawSpot = body.spot;
  if (!rawSpot || typeof rawSpot !== 'object') {
    return Response.json({ ok: false, error: 'Missing spot payload' }, { status: 400 });
  }

  const spotId = cleanStr(rawSpot.id, 80);
  const spotName = cleanStr(rawSpot.name, 100);
  const spotAddress = cleanStr(rawSpot.address, 160);
  const spotCity = cleanStr(rawSpot.city, 60);
  const spotState = cleanStr(rawSpot.state, 20);
  const spotZip = cleanStr(rawSpot.zip, 10);

  if (!spotId || !spotName) {
    return Response.json({ ok: false, error: 'Missing spot id or name' }, { status: 400 });
  }

  const adminPin = getEnv('ADMIN_PIN');
  const _isAdmin = safeEqual(body.adminPin, adminPin);
  void _isAdmin;

  const model = getEnv('GEMINI_MODEL') || 'gemini-3.5-flash-lite';
  const locationText = spotAddress || [spotCity, spotState, spotZip].filter(Boolean).join(' ');
  const prompt = [
    `Find the current menu price for a standard order of traditional bone-in chicken wings AND any weekly Wing Night specials at "${spotName}" located at "${locationText}".`,
    `Return ONLY a single valid JSON object with keys: orderPrice, wingCount, priceSource, styles, sauces, wingNightDays, wingNightDeal.`,
    `Never guess or invent a price or wing night deal. If not found online, use null or empty string/array.`,
  ].join('\n');

  try {
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const gRes = await fetch(geminiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        tools: [{ google_search: {} }],
        generationConfig: { temperature: 0.1, maxOutputTokens: 450 },
      }),
    });

    if (!gRes.ok) {
      console.error('Gemini upstream error:', gRes.status);
      return Response.json({ ok: false, error: 'Menu lookup failed' }, { status: 502 });
    }

    const gData = await gRes.json();
    const parts = gData?.candidates?.[0]?.content?.parts || [];
    const rawText = parts.map((p) => p.text || '').join('\n');
    const parsed = extractJson(rawText);

    if (!parsed) {
      return Response.json({ ok: false, error: 'Could not parse menu JSON' }, { status: 200 });
    }

    const rawPrice = Number(parsed.orderPrice);
    const orderPrice =
      !Number.isNaN(rawPrice) && rawPrice >= 4 && rawPrice <= 65
        ? Math.round(rawPrice * 100) / 100
        : null;

    const rawCount = Math.round(Number(parsed.wingCount));
    const wingCount =
      !Number.isNaN(rawCount) && rawCount >= 4 && rawCount <= 50 ? rawCount : null;

    return Response.json({
      ok: true,
      enriched: {
        orderPrice,
        wingCount,
        priceSource: orderPrice ? cleanStr(parsed.priceSource || 'Online Menu', 50) : 'Google Places',
        styles: Array.isArray(parsed.styles)
          ? parsed.styles.map((s) => cleanStr(s, 30)).filter(Boolean).slice(0, 6)
          : ['Bone-In', 'Boneless'],
        sauces: Array.isArray(parsed.sauces)
          ? parsed.sauces.map((s) => cleanStr(s, 40)).filter(Boolean).slice(0, 10)
          : ['Mild', 'Hot', 'BBQ', 'Garlic Parm'],
        wingNightDays: normalizeDays(parsed.wingNightDays),
        wingNightDeal: cleanStr(parsed.wingNightDeal, 100),
        lastUpdated: new Date().toISOString().slice(0, 10),
      },
    });
  } catch (err) {
    console.error('enrich.mjs error:', err);
    return Response.json({ ok: false, error: 'Enrichment failed' }, { status: 500 });
  }
};
