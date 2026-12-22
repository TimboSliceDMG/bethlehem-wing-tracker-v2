import { useEffect, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { Dices, Flame, MapPin, Sparkles, X } from 'lucide-react';
import type { WingSpot } from '../../types/wing';
import { getAggregateRatings, getPricePerWing } from '../../utils/scoring';
import { getSpotImageUrl } from '../../utils/spotImages';

interface WingSpinnerModalProps {
  spots: WingSpot[];
  onClose: () => void;
  onSelectWinner: (spotId: string) => void;
  onSpinTick: (ratio: number) => void;
  onSuccessSound: () => void;
}

export function WingSpinnerModal({
  spots,
  onClose,
  onSelectWinner,
  onSpinTick,
  onSuccessSound,
}: WingSpinnerModalProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<WingSpot | null>(null);
  const timerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);

  const startSpin = () => {
    if (spots.length === 0 || isSpinning) return;
    setIsSpinning(true);
    setWinner(null);

    const totalSteps = Math.min(26, Math.max(14, spots.length * 2));
    const finalIndex = Math.floor(Math.random() * spots.length);
    let step = 0;

    const tick = () => {
      step += 1;
      const ratio = step / totalSteps;
      const nextIdx =
        step >= totalSteps ? finalIndex : Math.floor(Math.random() * spots.length);
      setCurrentIdx(nextIdx);
      onSpinTick(ratio);

      if (step >= totalSteps) {
        setIsSpinning(false);
        setWinner(spots[finalIndex]);
        onSuccessSound();
        return;
      }
      const delay = 45 + Math.pow(ratio, 2.2) * 210;
      timerRef.current = window.setTimeout(tick, delay);
    };

    tick();
  };

  useEffect(() => {
    startSpin();
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useGSAP(
    () => {
      if (!winner || !cardRef.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      gsap.fromTo(
        cardRef.current,
        { scale: 0.94, opacity: 0.85 },
        { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(1.6)' }
      );
    },
    { dependencies: [winner] }
  );

  const displaySpot = winner ?? spots[currentIdx] ?? spots[0];
  if (!displaySpot) return null;

  const ratings = getAggregateRatings(displaySpot);
  const ppw = getPricePerWing(displaySpot);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-amber-500/40 bg-[#14100e] shadow-2xl shadow-orange-950/60"
      >
        <div className="flex items-center justify-between border-b border-stone-800 px-4 py-3">
          <div className="flex items-center gap-2">
            <Dices className="h-5 w-5 text-amber-400" />
            <h2 className="text-sm font-extrabold text-amber-50">Tonight&apos;s Wing Picker</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close spinner"
            className="rounded-lg p-1 text-stone-400 hover:bg-stone-900 hover:text-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div ref={cardRef} className="p-5">
          <div className="relative h-44 w-full overflow-hidden rounded-xl border border-stone-800">
            <img
              src={getSpotImageUrl(displaySpot)}
              alt={displaySpot.name}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover transition duration-150 ${
                isSpinning ? 'scale-105 blur-[1px]' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            <div className="absolute top-2.5 right-2.5 rounded-lg border border-amber-400/40 bg-black/80 px-2.5 py-1 text-sm font-black text-amber-300">
              {ratings.overall.toFixed(1)} / 10
            </div>
            <div className="absolute right-3 bottom-3 left-3">
              <div className="text-[11px] font-bold tracking-wider text-amber-400 uppercase">
                {isSpinning ? 'Rolling the fryer...' : 'Tonight’s Winner'}
              </div>
              <h3 className="truncate text-xl font-black text-white">{displaySpot.name}</h3>
              <p className="flex items-center gap-1 text-xs text-stone-300">
                <MapPin className="h-3 w-3 text-amber-400" />
                {displaySpot.neighborhood}
                {ppw !== null ? ` · $${ppw.toFixed(2)}/wing` : ''}
              </p>
            </div>
          </div>

          {displaySpot.wingNightDeal && (
            <div className="mt-3 flex items-center gap-2 rounded-lg border border-amber-500/25 bg-amber-950/35 px-3 py-2 text-xs text-amber-200">
              <Flame className="h-4 w-4 shrink-0 text-orange-400" />
              <span>{displaySpot.wingNightDeal}</span>
            </div>
          )}

          <div className="mt-4 flex gap-2.5">
            <button
              type="button"
              disabled={isSpinning}
              onClick={startSpin}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-stone-700 bg-stone-900 py-2.5 text-xs font-bold text-stone-200 transition hover:border-amber-500/50 hover:text-amber-300 disabled:opacity-50"
            >
              <Dices className="h-4 w-4" />
              Spin Again
            </button>
            <button
              type="button"
              disabled={isSpinning || !winner}
              onClick={() => {
                if (winner) {
                  onClose();
                  onSelectWinner(winner.id);
                }
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 py-2.5 text-xs font-black text-stone-950 shadow-lg shadow-orange-950/40 transition hover:brightness-110 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              Open Spot
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
