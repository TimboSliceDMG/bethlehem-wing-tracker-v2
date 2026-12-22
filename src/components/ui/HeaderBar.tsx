import { useRef, useState } from 'react';
import {
  Dices,
  Flame,
  LayoutGrid,
  Map as MapIcon,
  Search,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { ViewMode } from '../../types/wing';
import { getTodayDay } from '../../utils/scoring';

interface HeaderBarProps {
  activeCity: string;
  zip: string;
  zipStatus: string;
  isSearchingZip: boolean;
  viewMode: ViewMode;
  muted: boolean;
  tonightCount: number;
  onSearchZip: (zip: string) => void;
  onViewModeChange: (mode: ViewMode) => void;
  onToggleMute: () => void;
  onJumpToTonight: () => void;
  onOpenSpinner: () => void;
  onOpenDevPanel: () => void;
}

export function HeaderBar({
  activeCity,
  zip,
  zipStatus,
  isSearchingZip,
  viewMode,
  muted,
  tonightCount,
  onSearchZip,
  onViewModeChange,
  onToggleMute,
  onJumpToTonight,
  onOpenSpinner,
  onOpenDevPanel,
}: HeaderBarProps) {
  const [zipInput, setZipInput] = useState(zip);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);
  const today = getTodayDay();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchZip(zipInput);
  };

  // Hidden 5-tap gesture on the flame logo to open the private Owner Dev Panel
  const handleLogoTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) window.clearTimeout(tapTimerRef.current);
    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onOpenDevPanel();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1500);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-orange-950/70 bg-[#0e0a09]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleLogoTap}
            title="Wing Tracker"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-red-600 shadow-lg shadow-orange-950/60 transition active:scale-95"
          >
            <Flame className="h-5 w-5 text-stone-950" strokeWidth={2.5} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="bg-gradient-to-r from-amber-100 via-amber-200 to-orange-300 bg-clip-text text-base font-black tracking-tight text-transparent sm:text-lg">
                {activeCity} Wing Tracker
              </h1>
              <span className="rounded-md border border-orange-500/35 bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-orange-300 uppercase">
                V2
              </span>
            </div>
            <p className="text-xs text-stone-400">{zipStatus}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenSpinner}
            className="flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/15 px-2.5 py-1.5 text-xs font-bold text-amber-200 transition hover:bg-amber-500/25"
          >
            <Dices className="h-3.5 w-3.5 text-amber-400" />
            Pick Spot
          </button>

          <button
            type="button"
            onClick={onJumpToTonight}
            className="flex items-center gap-1.5 rounded-lg border border-red-500/35 bg-red-500/15 px-2.5 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/25"
          >
            <span className="h-2 w-2 rounded-full bg-red-400 animate-pulse" />
            {today} Wing Nights ({tonightCount})
          </button>

          <form
            onSubmit={handleSubmit}
            className="flex items-center overflow-hidden rounded-lg border border-stone-700/90 bg-[#171210]"
          >
            <input
              type="text"
              inputMode="numeric"
              maxLength={5}
              value={zipInput}
              onChange={(e) => setZipInput(e.target.value.replace(/\D/g, '').slice(0, 5))}
              placeholder="ZIP (18018)"
              aria-label="US ZIP code"
              className="w-24 bg-transparent px-2.5 py-1.5 text-xs font-medium text-stone-100 placeholder-stone-500 focus:outline-none"
            />
            <button
              type="submit"
              disabled={isSearchingZip}
              className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 py-1.5 text-xs font-black text-stone-950 transition hover:brightness-110 disabled:opacity-50"
            >
              <Search className="h-3.5 w-3.5" />
              {isSearchingZip ? '...' : 'Go'}
            </button>
          </form>

          <div className="flex items-center rounded-lg border border-stone-800 bg-[#171210] p-0.5">
            {(
              [
                { id: 'list', icon: LayoutGrid, label: 'List' },
                { id: 'map', icon: MapIcon, label: 'Map' },
                { id: 'rankings', icon: Trophy, label: 'Rankings' },
              ] as const
            ).map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => onViewModeChange(id)}
                className={`flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-bold transition ${
                  viewMode === id
                    ? 'bg-gradient-to-r from-orange-500/25 to-amber-500/25 text-amber-300 shadow-sm'
                    : 'text-stone-400 hover:text-stone-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute UI sound' : 'Mute UI sound'}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-stone-800 bg-[#171210] text-stone-400 transition hover:border-amber-500/40 hover:text-amber-300"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
