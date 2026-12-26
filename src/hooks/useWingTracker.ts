import { useCallback, useEffect, useMemo, useState } from 'react';
import { APP_CONFIG } from '../data/config';
import { SEED_SPOTS } from '../data/seedSpots';
import { fetchSharedReviews, isSupabaseConfigured, publishSharedReview } from '../lib/supabase';
import type { CommunityReview, FilterState, WingSpot } from '../types/wing';
import { discoverSpotsForLocation, lookupZipLocation } from '../utils/placesLookup';
import { getAggregateRatings, getPricePerWing, getTodayDay, isValidUsZip } from '../utils/scoring';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T | null;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

interface CachedZipEntry {
  city: string;
  state: string;
  sourceLabel: string;
  spots: WingSpot[];
  fetchedAt: number;
}

export function useWingTracker() {
  const [spots, setSpots] = useState<WingSpot[]>(SEED_SPOTS);
  const [storedReviews, setStoredReviews] = useState<Record<string, CommunityReview[]>>(() =>
    loadJson(APP_CONFIG.storageKeys.reviews, {})
  );
  const [sharedReviews, setSharedReviews] = useState<Record<string, CommunityReview[]>>({});
  const [zipCache, setZipCache] = useState<Record<string, CachedZipEntry>>(() =>
    loadJson(APP_CONFIG.storageKeys.zipCache, {})
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    loadJson(APP_CONFIG.storageKeys.savedIds, [])
  );
  const [visitedIds, setVisitedIds] = useState<string[]>(() =>
    loadJson(APP_CONFIG.storageKeys.visitedIds, [])
  );
  const [devOverrides, setDevOverrides] = useState<Record<string, Partial<WingSpot>>>(() =>
    loadJson(APP_CONFIG.storageKeys.devOverrides, {})
  );
  const [devCustomSpots, setDevCustomSpots] = useState<WingSpot[]>(() =>
    loadJson(APP_CONFIG.storageKeys.devCustomSpots, [])
  );

  const [filters, setFilters] = useState<FilterState>({
    query: '',
    zip: APP_CONFIG.defaultZip,
    day: 'All',
    style: 'All',
    passport: 'all',
    sortBy: 'overall',
    wingNightOnly: false,
  });
  const [selectedSpotId, setSelectedSpotId] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState<string>(APP_CONFIG.defaultCity);
  const [zipStatus, setZipStatus] = useState<string>(
    `Showing ${SEED_SPOTS.length} curated Bethlehem, PA spots`
  );
  const [isSearchingZip, setIsSearchingZip] = useState<boolean>(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    void fetchSharedReviews().then((grouped) => {
      if (active) setSharedReviews(grouped);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(APP_CONFIG.storageKeys.reviews, JSON.stringify(storedReviews));
      localStorage.setItem(APP_CONFIG.storageKeys.zipCache, JSON.stringify(zipCache));
      localStorage.setItem(APP_CONFIG.storageKeys.savedIds, JSON.stringify(savedIds));
      localStorage.setItem(APP_CONFIG.storageKeys.visitedIds, JSON.stringify(visitedIds));
      localStorage.setItem(APP_CONFIG.storageKeys.devOverrides, JSON.stringify(devOverrides));
      localStorage.setItem(APP_CONFIG.storageKeys.devCustomSpots, JSON.stringify(devCustomSpots));
    } catch {
      // Ignore storage quota errors
    }
  }, [storedReviews, zipCache, savedIds, visitedIds, devOverrides, devCustomSpots]);

  const mergedSpots = useMemo<WingSpot[]>(() => {
    const isBethlehem = APP_CONFIG.bethlehemZips.includes(filters.zip);
    const matchingCustom = devCustomSpots.filter(
      (cs) =>
        (isBethlehem && APP_CONFIG.bethlehemZips.includes(cs.zip)) ||
        cs.zip === filters.zip ||
        cs.city.toLowerCase() === activeCity.toLowerCase()
    );

    const combined = [...matchingCustom, ...spots];
    const seen = new Set<string>();
    const deduped: WingSpot[] = [];

    for (const raw of combined) {
      if (seen.has(raw.id)) continue;
      seen.add(raw.id);
      const override = devOverrides[raw.id];
      const spot = override ? { ...raw, ...override } : raw;
      const localExtra = storedReviews[spot.id] || [];
      const cloudExtra = sharedReviews[spot.id] || [];
      const allExtra = [...localExtra, ...cloudExtra];
      const seenRev = new Set<string>();
      const combinedReviews = [...allExtra, ...spot.reviews].filter((r) => {
        if (seenRev.has(r.id)) return false;
        seenRev.add(r.id);
        return true;
      });
      deduped.push({ ...spot, reviews: combinedReviews });
    }
    return deduped;
  }, [spots, devCustomSpots, devOverrides, storedReviews, sharedReviews, filters.zip, activeCity]);

  const filteredSpots = useMemo<WingSpot[]>(() => {
    const q = filters.query.trim().toLowerCase();
    const targetDay = filters.day === 'Today' ? getTodayDay() : filters.day;

    const list = mergedSpots.filter((spot) => {
      if (filters.wingNightOnly && spot.wingNightDays.length === 0) return false;
      if (targetDay !== 'All' && !spot.wingNightDays.includes(targetDay)) return false;
      if (filters.style !== 'All' && !spot.styles.includes(filters.style)) return false;
      if (filters.passport === 'saved' && !savedIds.includes(spot.id)) return false;
      if (filters.passport === 'visited' && !visitedIds.includes(spot.id)) return false;

      if (q) {
        const haystack = [
          spot.name,
          spot.neighborhood,
          spot.city,
          spot.zip,
          spot.wingNightDeal,
          ...spot.sauces,
          ...spot.styles,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      const ra = getAggregateRatings(a);
      const rb = getAggregateRatings(b);
      switch (filters.sortBy) {
        case 'pricePerWing': {
          const pa = getPricePerWing(a) ?? 99;
          const pb = getPricePerWing(b) ?? 99;
          return pa - pb;
        }
        case 'crispiness':
          return rb.crispiness - ra.crispiness;
        case 'sauceHeat':
          return rb.sauceHeat - ra.sauceHeat;
        case 'value':
          return rb.value - ra.value;
        case 'reviews':
          return b.reviews.length - a.reviews.length || rb.overall - ra.overall;
        case 'overall':
        default:
          return rb.overall - ra.overall;
      }
    });
  }, [mergedSpots, filters, savedIds, visitedIds]);

  const selectedSpot = useMemo(
    () => mergedSpots.find((s) => s.id === selectedSpotId) ?? null,
    [mergedSpots, selectedSpotId]
  );

  const toggleSaved = useCallback((spotId: string) => {
    setSavedIds((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId]
    );
  }, []);

  const toggleVisited = useCallback((spotId: string) => {
    setVisitedIds((prev) =>
      prev.includes(spotId) ? prev.filter((id) => id !== spotId) : [...prev, spotId]
    );
  }, []);

  const addReview = useCallback((review: Omit<CommunityReview, 'id' | 'createdAt'>) => {
    const newReview: CommunityReview = {
      ...review,
      id: `rev-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setStoredReviews((prev) => ({
      ...prev,
      [review.spotId]: [newReview, ...(prev[review.spotId] || [])],
    }));
    // Automatically mark a spot as visited once you review it
    setVisitedIds((prev) => (prev.includes(review.spotId) ? prev : [...prev, review.spotId]));
    // Sync to shared Supabase database when configured
    if (isSupabaseConfigured) {
      void publishSharedReview(newReview);
    }
  }, []);

  // Dev Panel: owner-only spot creation, editing, and deletion
  const saveDevSpot = useCallback((spot: WingSpot, isNew: boolean) => {
    if (isNew) {
      setDevCustomSpots((prev) => [spot, ...prev]);
    } else {
      setDevCustomSpots((prev) => {
        const exists = prev.some((s) => s.id === spot.id);
        return exists ? prev.map((s) => (s.id === spot.id ? spot : s)) : prev;
      });
      setDevOverrides((prev) => ({ ...prev, [spot.id]: spot }));
    }
  }, []);

  const deleteDevCustomSpot = useCallback((spotId: string) => {
    setDevCustomSpots((prev) => prev.filter((s) => s.id !== spotId));
    setDevOverrides((prev) => {
      const next = { ...prev };
      delete next[spotId];
      return next;
    });
  }, []);

  const searchZip = useCallback(
    async (rawZip: string) => {
      const zip = rawZip.trim();
      if (!isValidUsZip(zip)) {
        setZipStatus('Enter a valid 5-digit US ZIP code.');
        return;
      }

      setFilters((prev) => ({ ...prev, zip, day: 'All', style: 'All', passport: 'all', query: '' }));
      setSelectedSpotId(null);

      if (APP_CONFIG.bethlehemZips.includes(zip)) {
        setSpots(SEED_SPOTS);
        setActiveCity(APP_CONFIG.defaultCity);
        setZipStatus(`Showing ${SEED_SPOTS.length} curated Bethlehem, PA (${zip}) wing spots`);
        return;
      }

      const cached = zipCache[zip];
      if (
        cached &&
        cached.spots.length > 0 &&
        Date.now() - cached.fetchedAt < 1000 * 60 * 60 * 24 * 7
      ) {
        setSpots(cached.spots);
        setActiveCity(cached.city || APP_CONFIG.defaultCity);
        setZipStatus(
          `Showing ${cached.spots.length} wing spots near ${cached.city}, ${cached.state} (${zip}) via ${cached.sourceLabel}`
        );
        return;
      }

      setIsSearchingZip(true);
      setZipStatus(`Looking up ZIP ${zip}...`);

      try {
        const loc = await lookupZipLocation(zip);
        if (!loc) {
          setZipStatus(`ZIP ${zip} was not found. Enter a valid US ZIP code.`);
          setIsSearchingZip(false);
          return;
        }

        const result = await discoverSpotsForLocation(loc, (msg) => setZipStatus(msg));
        if (result.spots.length > 0) {
          setSpots(result.spots);
          setActiveCity(loc.city || APP_CONFIG.defaultCity);
          setZipCache((prev) => ({
            ...prev,
            [zip]: {
              city: loc.city,
              state: loc.state,
              sourceLabel: result.sourceLabel,
              spots: result.spots,
              fetchedAt: Date.now(),
            },
          }));
          setZipStatus(
            `Found ${result.spots.length} wing spots near ${loc.city}, ${loc.state} (${zip}) via ${result.sourceLabel}`
          );
        } else {
          setZipStatus(
            `No wing spots returned right now for ${loc.city}, ${loc.state} (${zip}). Try again in a moment.`
          );
        }
      } catch {
        setZipStatus(`Lookup timed out for ${zip}. Please try again.`);
      } finally {
        setIsSearchingZip(false);
      }
    },
    [zipCache]
  );

  return {
    spots: filteredSpots,
    allSpots: mergedSpots,
    allSpotsCount: mergedSpots.length,
    activeCity,
    filters,
    setFilters,
    selectedSpot,
    setSelectedSpotId,
    savedIds,
    visitedIds,
    toggleSaved,
    toggleVisited,
    addReview,
    saveDevSpot,
    deleteDevCustomSpot,
    devCustomSpotIds: devCustomSpots.map((s) => s.id),
    searchZip,
    zipStatus,
    isSearchingZip,
  };
}
