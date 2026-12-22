export type WingNightDay = 'Sun' | 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';

export type WingStyle =
  | 'Bone-In'
  | 'Boneless'
  | 'Naked'
  | 'Breaded'
  | 'Smoked'
  | 'Char-Grilled'
  | 'Whole Wing';

export type SortOption =
  | 'overall'
  | 'pricePerWing'
  | 'crispiness'
  | 'sauceHeat'
  | 'value'
  | 'reviews';

export type ViewMode = 'list' | 'map' | 'rankings';

export type PassportFilter = 'all' | 'saved' | 'visited';

export type HeatLevel = 1 | 2 | 3 | 4 | 5;

export interface WingChecklist {
  blueCheese: boolean;
  celery: boolean;
  flatsDrums: boolean;
  staysCrispy: boolean;
  evenSauce: boolean;
  worthDrive: boolean;
}

export interface LocationInfo {
  zip: string;
  city: string;
  state: string;
  lat: number;
  lon: number;
}

export interface RatingBreakdown {
  crispiness: number;
  sauceHeat: number;
  value: number;
}

export interface CommunityReview {
  id: string;
  spotId: string;
  author: string;
  createdAt: string;
  crispiness: number;
  sauceHeat: number;
  value: number;
  heatLevel?: HeatLevel;
  checklist?: Partial<WingChecklist>;
  photoDataUrl?: string;
  favoriteSauce: string;
  style: WingStyle;
  note: string;
}

export interface WingSpot {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number | null;
  lon: number | null;
  mapsUrl: string;
  orderPrice: number | null;
  wingCount: number | null;
  priceSource: string;
  styles: WingStyle[];
  sauces: string[];
  wingNightDays: WingNightDay[];
  wingNightDeal: string;
  founderScore: number | null;
  founderNote: string;
  verifiedPartner?: boolean;
  featuredDeal?: boolean;
  featuredDealText?: string;
  orderUrl?: string;
  source: 'curated' | 'google' | 'osm' | 'community';
  lastUpdated: string;
  baseRatings: RatingBreakdown;
  reviews: CommunityReview[];
}

export interface FilterState {
  query: string;
  zip: string;
  day: 'All' | 'Today' | WingNightDay;
  style: 'All' | WingStyle;
  passport: PassportFilter;
  sortBy: SortOption;
  wingNightOnly: boolean;
}
