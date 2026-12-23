import { APP_CONFIG } from '../data/config';
import type { RatingBreakdown, WingNightDay, WingSpot } from '../types/wing';

export function isValidUsZip(zip: string): boolean {
  return /^\d{5}$/.test(zip.trim());
}

export function getTodayDay(): WingNightDay {
  return APP_CONFIG.days[new Date().getDay()];
}

export function getPricePerWing(spot: WingSpot): number | null {
  if (spot.orderPrice === null || spot.wingCount === null || spot.wingCount <= 0) {
    return null;
  }
  return spot.orderPrice / spot.wingCount;
}

export function getAggregateRatings(spot: WingSpot): RatingBreakdown & { overall: number } {
  const count = spot.reviews.length;
  // Blend curated baseline (weight 2) with all community reviews
  const baseWeight = 2;
  const totalWeight = baseWeight + count;

  const sumCrisp =
    spot.baseRatings.crispiness * baseWeight +
    spot.reviews.reduce((acc, r) => acc + r.crispiness, 0);
  const sumSauce =
    spot.baseRatings.sauceHeat * baseWeight +
    spot.reviews.reduce((acc, r) => acc + r.sauceHeat, 0);
  const sumValue =
    spot.baseRatings.value * baseWeight +
    spot.reviews.reduce((acc, r) => acc + r.value, 0);

  const crispiness = Math.round((sumCrisp / totalWeight) * 10) / 10;
  const sauceHeat = Math.round((sumSauce / totalWeight) * 10) / 10;
  const value = Math.round((sumValue / totalWeight) * 10) / 10;

  const { ratingWeights } = APP_CONFIG;
  const overall =
    Math.round(
      (crispiness * ratingWeights.crispiness +
        sauceHeat * ratingWeights.sauceHeat +
        value * ratingWeights.value) *
        10
    ) / 10;

  return { crispiness, sauceHeat, value, overall };
}
