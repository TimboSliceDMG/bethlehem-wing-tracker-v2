import type { HeatLevel, WingChecklist, WingNightDay, WingStyle } from '../types/wing';

export const APP_CONFIG = {
  appName: 'Bethlehem Wing Tracker',
  version: '2.1',
  defaultCity: 'Bethlehem',
  defaultState: 'PA',
  defaultZip: '18018',
  bethlehemZips: ['18015', '18017', '18018', '18020', '18055', '18109'] as readonly string[],
  defaultCenter: {
    lat: 40.6259,
    lon: -75.3705,
    zoom: 13,
  },
  ratingWeights: {
    crispiness: 0.4,
    sauceHeat: 0.35,
    value: 0.25,
  },
  storageKeys: {
    reviews: 'bwt_v2_reviews',
    soundMuted: 'bwt_v2_sound_muted',
    zipCache: 'bwt_v2_zip_cache',
    savedIds: 'bwt_v2_saved_ids',
    visitedIds: 'bwt_v2_visited_ids',
    devOverrides: 'bwt_v2_dev_overrides',
    devCustomSpots: 'bwt_v2_dev_custom_spots',
  },
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as WingNightDay[],
  styles: [
    'Bone-In',
    'Boneless',
    'Smoked',
    'Char-Grilled',
    'Breaded',
    'Naked',
    'Whole Wing',
  ] as WingStyle[],
  heatLabels: {
    1: 'Mild',
    2: 'Medium',
    3: 'Hot',
    4: 'Burn',
    5: 'Reaper',
  } as Record<HeatLevel, string>,
  checklistLabels: [
    { key: 'blueCheese', label: 'Blue Cheese' },
    { key: 'celery', label: 'Celery' },
    { key: 'flatsDrums', label: 'Flats & Drums' },
    { key: 'staysCrispy', label: 'Stays Crispy' },
    { key: 'evenSauce', label: 'Even Sauce' },
    { key: 'worthDrive', label: 'Worth the Drive' },
  ] as ReadonlyArray<{ key: keyof WingChecklist; label: string }>,
  animation: {
    cardStagger: 0.04,
    modalDuration: 0.32,
  },
} as const;
