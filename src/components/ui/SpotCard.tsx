import { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  Flame,
  MapPin,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import type { WingSpot } from '../../types/wing';
import { getAggregateRatings, getPricePerWing, getTodayDay } from '../../utils/scoring';
import { getSpotImageUrl } from '../../utils/spotImages';

interface SpotCardProps {
  spot: WingSpot;
  isSelected: boolean;
  isSaved: boolean;
  isVisited: boolean;
  onSelect: (spotId: string) => void;
  onToggleSaved: (spotId: string) => void;
  onToggleVisited: (spotId: string) => void;
}

function ScoreBar({ label, value, colorClass }: { label: string; value: number; colorClass: string }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-stone-400">{label}</span>
        <span className="font-bold text-stone-200">{value.toFixed(1)}</span>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-800/90">
        <div
          className={`h-full rounded-full transition-all duration-300 ${colorClass}`}
          style={{ width: `${Math.min(100, Math.max(0, value * 10))}%` }}
        />
      </div>
    </div>
  );
}

export function SpotCard({
  spot,
  isSelected,
  isSaved,
  isVisited,
  onSelect,
  onToggleSaved,
  onToggleVisited,
}: SpotCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const ratings = getAggregateRatings(spot);
  const ppw = getPricePerWing(spot);
  const today = getTodayDay();
  const isWingNightToday = spot.wingNightDays.includes(today);
  const communityPhoto = spot.reviews.find((r) => r.photoDataUrl)?.photoDataUrl;
  const imageUrl = communityPhoto || getSpotImageUrl(spot);

  return (
    <article
      onClick={() => onSelect(spot.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(spot.id);
        }
      }}
      className={`wing-card group flex cursor-pointer flex-col overflow-hidden rounded-2xl border transition-all duration-200 ${
        isSelected
          ? 'border-orange-500/80 bg-[#1a1310] shadow-lg shadow-orange-950/40'
          : 'border-stone-800/90 bg-[#15100e]/90 hover:border-orange-500/45 hover:bg-[#1a1411]'
      }`}
    >
      <div className="relative h-36 w-full overflow-hidden bg-gradient-to-br from-[#1d1410] via-orange-950/40 to-[#0e0a09]">
        {!imgFailed ? (
          <img
            key={imageUrl}
            src={imageUrl}
            alt={`${spot.name} wings and pub`}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <Flame className="h-10 w-10 text-orange-500/40" />
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#140f0d] via-[#140f0d]/35 to-transparent" />

        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          <button
            type="button"
            aria-label={isSaved ? 'Remove bookmark' : 'Save spot'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleSaved(spot.id);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border backdrop-blur-sm transition ${
              isSaved
                ? 'border-amber-400/60 bg-amber-500 text-stone-950'
                : 'border-stone-700/70 bg-black/65 text-stone-200 hover:border-amber-400/60 hover:text-amber-300'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          </button>

          <button
            type="button"
            aria-label={isVisited ? 'Unmark visited' : 'Mark visited'}
            onClick={(e) => {
              e.stopPropagation();
              onToggleVisited(spot.id);
            }}
            className={`flex h-7 w-7 items-center justify-center rounded-lg border backdrop-blur-sm transition ${
              isVisited
                ? 'border-emerald-400/70 bg-emerald-500 text-stone-950'
                : 'border-stone-700/70 bg-black/65 text-stone-200 hover:border-emerald-400/60 hover:text-emerald-300'
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </button>

          {isWingNightToday && (
            <span className="inline-flex items-center gap-1 rounded-full border border-red-400/40 bg-red-600/90 px-2 py-0.5 text-[10px] font-bold text-white uppercase shadow">
              <Flame className="h-3 w-3" /> Tonight
            </span>
          )}
        </div>

        <div className="absolute top-2.5 right-2.5 flex flex-col items-end gap-1">
          <div className="flex items-baseline gap-0.5 rounded-xl border border-amber-400/45 bg-black/80 px-2.5 py-1 backdrop-blur-sm">
            <span className="text-base font-black text-amber-300">{ratings.overall.toFixed(1)}</span>
            <span className="text-[10px] font-semibold text-amber-400/70">/10</span>
          </div>
          {ppw !== null && (
            <span className="rounded-md bg-black/80 px-2 py-0.5 text-[11px] font-bold text-emerald-400 backdrop-blur-sm">
              ${ppw.toFixed(2)}/wing
            </span>
          )}
        </div>

        <div className="absolute right-3 bottom-2.5 left-3">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-base font-extrabold text-amber-50 drop-shadow group-hover:text-amber-300">
              {spot.name}
            </h2>
            {spot.verifiedPartner && (
              <span title="Verified Partner" className="shrink-0 text-sky-400">
                <BadgeCheck className="h-4 w-4" />
              </span>
            )}
          </div>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-stone-300 drop-shadow">
            <MapPin className="h-3 w-3 shrink-0 text-orange-400" />
            <span className="truncate">
              {spot.neighborhood} · {spot.city}, {spot.state}
            </span>
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        {spot.wingNightDeal && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-orange-500/25 bg-orange-950/35 px-2.5 py-1.5 text-xs text-amber-200">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-orange-400" />
            <span className="font-semibold text-amber-300">{spot.wingNightDays.join(', ')}:</span>
            <span className="truncate text-stone-200">{spot.wingNightDeal}</span>
          </div>
        )}

        <div className="grid grid-cols-3 gap-2.5">
          <ScoreBar label="Crispiness" value={ratings.crispiness} colorClass="bg-amber-400" />
          <ScoreBar label="Sauce & Heat" value={ratings.sauceHeat} colorClass="bg-red-500" />
          <ScoreBar label="Value" value={ratings.value} colorClass="bg-emerald-400" />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {spot.sauces.slice(0, 4).map((sauce) => (
            <span
              key={sauce}
              className="rounded-md border border-stone-800/90 bg-[#0d0a08] px-2 py-0.5 text-[11px] text-stone-300"
            >
              {sauce}
            </span>
          ))}
          {spot.sauces.length > 4 && (
            <span className="rounded-md px-1.5 py-0.5 text-[11px] text-stone-500">
              +{spot.sauces.length - 4} more
            </span>
          )}
        </div>

        <div className="mt-auto flex items-center justify-between border-t border-stone-800/80 pt-3 text-xs">
          <div className="flex items-center gap-3 text-stone-400">
            {spot.orderPrice !== null && spot.wingCount !== null ? (
              <span>
                ${spot.orderPrice.toFixed(2)} / {spot.wingCount}pc
              </span>
            ) : (
              <span>Price pending</span>
            )}
            <span className="flex items-center gap-1">
              <MessageSquare className="h-3 w-3" />
              {spot.reviews.length} {spot.reviews.length === 1 ? 'review' : 'reviews'}
            </span>
          </div>

          <span className="inline-flex items-center gap-1 font-bold text-orange-400 group-hover:text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            Rate & Details
          </span>
        </div>
      </div>
    </article>
  );
}
