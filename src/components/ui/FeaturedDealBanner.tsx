import { BadgeCheck, ExternalLink, Flame } from 'lucide-react';
import type { WingSpot } from '../../types/wing';

interface FeaturedDealBannerProps {
  spot: WingSpot;
  onOpenSpot: (spotId: string) => void;
}

export function FeaturedDealBanner({ spot, onOpenSpot }: FeaturedDealBannerProps) {
  const dealCopy = spot.featuredDealText || spot.wingNightDeal;
  if (!dealCopy) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/35 bg-gradient-to-r from-[#21150e] via-[#1a110c] to-[#150f0d] px-4 py-3 shadow-lg shadow-orange-950/30">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
          <Flame className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-amber-300 uppercase">
              Featured Partner
            </span>
            <span className="inline-flex items-center gap-1 truncate text-sm font-extrabold text-amber-50">
              {spot.name}
              {spot.verifiedPartner && (
                <BadgeCheck className="h-4 w-4 shrink-0 text-sky-400" />
              )}
            </span>
          </div>
          <p className="mt-0.5 truncate text-xs text-stone-300">{dealCopy}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {spot.orderUrl && (
          <a
            href={spot.orderUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-700 bg-stone-900 px-3 py-1.5 text-xs font-bold text-stone-100 transition hover:border-amber-400 hover:text-amber-300"
          >
            Order / Menu <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
        <button
          type="button"
          onClick={() => onOpenSpot(spot.id)}
          className="rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3 py-1.5 text-xs font-black text-stone-950 transition hover:brightness-110"
        >
          View Spot
        </button>
      </div>
    </div>
  );
}
