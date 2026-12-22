import { useMemo, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Award, Calendar, CheckCircle2, Flame, Medal, Trophy } from 'lucide-react';
import type { WingSpot } from '../../types/wing';
import { getAggregateRatings, getPricePerWing } from '../../utils/scoring';
import { getSpotImageUrl } from '../../utils/spotImages';

type BoardCategory = 'overall' | 'crispiness' | 'sauceHeat' | 'value' | 'deals';

interface RankingsBoardProps {
  activeCity: string;
  spots: WingSpot[];
  visitedIds: string[];
  onSelectSpot: (spotId: string) => void;
  onTick: () => void;
}

const CATEGORIES: ReadonlyArray<{ id: BoardCategory; label: string }> = [
  { id: 'overall', label: 'Best Overall' },
  { id: 'crispiness', label: 'Crispiest' },
  { id: 'sauceHeat', label: 'Sauce & Heat' },
  { id: 'value', label: 'Best $/Wing' },
  { id: 'deals', label: 'Wing Night Deals' },
];

export function RankingsBoard({
  activeCity,
  spots,
  visitedIds,
  onSelectSpot,
  onTick,
}: RankingsBoardProps) {
  const [category, setCategory] = useState<BoardCategory>('overall');
  const boardRef = useRef<HTMLDivElement | null>(null);

  const ranked = useMemo(() => {
    const base =
      category === 'deals' ? spots.filter((s) => s.wingNightDays.length > 0 || s.wingNightDeal) : spots;

    return [...base].sort((a, b) => {
      const ra = getAggregateRatings(a);
      const rb = getAggregateRatings(b);
      switch (category) {
        case 'crispiness':
          return rb.crispiness - ra.crispiness || rb.overall - ra.overall;
        case 'sauceHeat':
          return rb.sauceHeat - ra.sauceHeat || rb.overall - ra.overall;
        case 'value': {
          const pa = getPricePerWing(a) ?? 99;
          const pb = getPricePerWing(b) ?? 99;
          return pa - pb || rb.value - ra.value;
        }
        case 'deals':
          return b.wingNightDays.length - a.wingNightDays.length || rb.overall - ra.overall;
        case 'overall':
        default:
          return rb.overall - ra.overall;
      }
    });
  }, [spots, category]);

  useGSAP(
    () => {
      if (!boardRef.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      gsap.fromTo(
        boardRef.current.querySelectorAll('.podium-card, .rank-row'),
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.32, stagger: 0.035, ease: 'power3.out', overwrite: 'auto' }
      );
    },
    { scope: boardRef, dependencies: [category, ranked.length] }
  );

  const topThree = ranked.slice(0, 3);
  const rest = ranked.slice(3);

  const getMetricDisplay = (spot: WingSpot) => {
    const r = getAggregateRatings(spot);
    const ppw = getPricePerWing(spot);
    if (category === 'crispiness') return { value: r.crispiness.toFixed(1), sub: 'Crispiness' };
    if (category === 'sauceHeat') return { value: r.sauceHeat.toFixed(1), sub: 'Sauce & Heat' };
    if (category === 'value') {
      return {
        value: ppw !== null ? `$${ppw.toFixed(2)}` : r.value.toFixed(1),
        sub: ppw !== null ? 'per wing' : 'Value Score',
      };
    }
    return { value: r.overall.toFixed(1), sub: 'Wing Score' };
  };

  return (
    <div ref={boardRef} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-[#1a1310] via-[#1f1612] to-[#16110e] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 text-stone-950 shadow-lg shadow-orange-950/50">
            <Trophy className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-amber-50">{activeCity} Wing Rankings</h2>
            <p className="text-xs text-stone-400">
              Live leaderboard ranked by community ratings, crunch, sauce heat, and wing value.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                onTick();
                setCategory(cat.id);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                category === cat.id
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 shadow-md shadow-orange-950/40'
                  : 'border border-stone-800 bg-stone-950/70 text-stone-300 hover:border-amber-500/40 hover:text-amber-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {ranked.length === 0 ? (
        <div className="rounded-2xl border border-stone-800 bg-[#14100e] p-10 text-center text-sm text-stone-400">
          No spots match this ranking category yet.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {topThree.map((spot, index) => {
              const metric = getMetricDisplay(spot);
              const visited = visitedIds.includes(spot.id);
              const podiumStyle =
                index === 0
                  ? 'border-amber-400/70 shadow-amber-950/40 from-amber-500/20'
                  : index === 1
                    ? 'border-stone-400/50 shadow-stone-950/40 from-stone-400/15'
                    : 'border-orange-600/50 shadow-orange-950/40 from-orange-700/15';
              const RankIcon = index === 0 ? Trophy : index === 1 ? Medal : Award;
              const badgeColor =
                index === 0
                  ? 'bg-amber-400 text-stone-950'
                  : index === 1
                    ? 'bg-stone-300 text-stone-950'
                    : 'bg-orange-500 text-stone-950';

              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onSelectSpot(spot.id)}
                  className={`podium-card group relative flex flex-col overflow-hidden rounded-2xl border bg-gradient-to-b ${podiumStyle} via-[#171210] to-[#120e0c] text-left shadow-xl transition hover:-translate-y-0.5`}
                >
                  <div className="relative h-32 w-full overflow-hidden">
                    <img
                      src={getSpotImageUrl(spot)}
                      alt={spot.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14100e] via-[#14100e]/40 to-transparent" />
                    <span
                      className={`absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-black shadow ${badgeColor}`}
                    >
                      <RankIcon className="h-3.5 w-3.5" /> #{index + 1}
                    </span>
                    {visited && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-stone-950">
                        <CheckCircle2 className="h-3 w-3" /> Visited
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <h3 className="truncate text-base font-extrabold text-amber-50 group-hover:text-amber-300">
                        {spot.name}
                      </h3>
                      <p className="text-xs text-stone-400">
                        {spot.neighborhood} · {spot.city}, {spot.state}
                      </p>
                      {spot.wingNightDeal && (
                        <p className="mt-2 flex items-center gap-1.5 truncate text-xs text-amber-300">
                          <Calendar className="h-3.5 w-3.5 shrink-0" />
                          {spot.wingNightDeal}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-end justify-between border-t border-stone-800/80 pt-3">
                      <div>
                        <div className="text-2xl font-black text-amber-300">{metric.value}</div>
                        <div className="text-[10px] font-semibold tracking-wide text-stone-400 uppercase">
                          {metric.sub}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-orange-400">
                        <Flame className="h-3.5 w-3.5" /> Inspect
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {rest.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-stone-800/90 bg-[#14100e]">
              <div className="divide-y divide-stone-800/70">
                {rest.map((spot, idx) => {
                  const rank = idx + 4;
                  const r = getAggregateRatings(spot);
                  const ppw = getPricePerWing(spot);
                  const visited = visitedIds.includes(spot.id);
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => onSelectSpot(spot.id)}
                      className="rank-row flex w-full flex-wrap items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-amber-500/5"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-stone-800 bg-stone-950 text-xs font-black text-stone-400">
                          #{rank}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="truncate text-sm font-bold text-stone-100">
                              {spot.name}
                            </span>
                            {visited && (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                            )}
                          </div>
                          <p className="truncate text-xs text-stone-400">
                            {spot.neighborhood}
                            {spot.wingNightDeal ? ` · ${spot.wingNightDeal}` : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs">
                        <div className="hidden items-center gap-3 sm:flex">
                          <span className="text-amber-300">Crisp {r.crispiness.toFixed(1)}</span>
                          <span className="text-red-400">Sauce {r.sauceHeat.toFixed(1)}</span>
                          <span className="text-emerald-400">
                            {ppw !== null ? `$${ppw.toFixed(2)}/w` : `Val ${r.value.toFixed(1)}`}
                          </span>
                        </div>
                        <span className="rounded-lg border border-amber-500/30 bg-amber-500/15 px-2.5 py-1 font-black text-amber-300">
                          {r.overall.toFixed(1)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
