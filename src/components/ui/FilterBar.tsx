import { Bookmark, CheckCircle2, Search, SlidersHorizontal, X } from 'lucide-react';
import { APP_CONFIG } from '../../data/config';
import type {
  FilterState,
  PassportFilter,
  SortOption,
  WingNightDay,
  WingStyle,
} from '../../types/wing';

interface FilterBarProps {
  activeCity: string;
  filters: FilterState;
  resultCount: number;
  totalCount: number;
  savedCount: number;
  visitedCount: number;
  onChange: (next: FilterState) => void;
  onTick: () => void;
}

const DAY_PILLS: Array<'All' | 'Today' | WingNightDay> = [
  'All',
  'Today',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
  'Sun',
];

export function FilterBar({
  activeCity,
  filters,
  resultCount,
  totalCount,
  savedCount,
  visitedCount,
  onChange,
  onTick,
}: FilterBarProps) {
  const update = (patch: Partial<FilterState>) => {
    onTick();
    onChange({ ...filters, ...patch });
  };

  const progressPct = totalCount > 0 ? Math.min(100, Math.round((visitedCount / totalCount) * 100)) : 0;

  return (
    <section className="border-b border-orange-950/60 bg-[#140f0d]/85 px-4 py-3">
      <div className="mx-auto flex max-w-[1600px] flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative min-w-[220px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-500" />
            <input
              type="text"
              aria-label="Search wing spots"
              value={filters.query}
              onChange={(e) => onChange({ ...filters, query: e.target.value })}
              placeholder="Search spots, sauces (Keystone Gold, Mango Habanero), or neighborhoods..."
              className="w-full rounded-lg border border-stone-800 bg-[#0d0a08] py-2 pr-8 pl-9 text-xs text-stone-100 placeholder-stone-500 transition focus:border-orange-500/60 focus:outline-none"
            />
            {filters.query && (
              <button
                type="button"
                onClick={() => update({ query: '' })}
                aria-label="Clear search"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 text-stone-500 hover:text-stone-200"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-stone-800 bg-[#0d0a08] px-2.5 py-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-stone-500" />
              <select
                value={filters.style}
                onChange={(e) => update({ style: e.target.value as 'All' | WingStyle })}
                aria-label="Filter by wing style"
                className="bg-transparent text-xs font-medium text-stone-200 focus:outline-none"
              >
                <option value="All" className="bg-stone-900">
                  All Styles
                </option>
                {APP_CONFIG.styles.map((style) => (
                  <option key={style} value={style} className="bg-stone-900">
                    {style}
                  </option>
                ))}
              </select>
            </div>

            <select
              value={filters.sortBy}
              onChange={(e) => update({ sortBy: e.target.value as SortOption })}
              aria-label="Sort wing spots"
              className="rounded-lg border border-stone-800 bg-[#0d0a08] px-2.5 py-1.5 text-xs font-medium text-stone-200 focus:border-orange-500/60 focus:outline-none"
            >
              <option value="overall" className="bg-stone-900">
                Sort: Best Overall
              </option>
              <option value="pricePerWing" className="bg-stone-900">
                Sort: Lowest $/Wing
              </option>
              <option value="crispiness" className="bg-stone-900">
                Sort: Crispiest
              </option>
              <option value="sauceHeat" className="bg-stone-900">
                Sort: Best Sauce & Heat
              </option>
              <option value="value" className="bg-stone-900">
                Sort: Best Value
              </option>
              <option value="reviews" className="bg-stone-900">
                Sort: Most Reviews
              </option>
            </select>

            <div className="flex items-center rounded-lg border border-stone-800 bg-[#0d0a08] p-0.5 text-xs">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'saved', label: `Saved (${savedCount})` },
                  { id: 'visited', label: `Visited (${visitedCount})` },
                ] as ReadonlyArray<{ id: PassportFilter; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => update({ passport: tab.id })}
                  className={`flex items-center gap-1 rounded-md px-2 py-1 font-semibold transition ${
                    filters.passport === tab.id
                      ? 'bg-orange-500/20 text-amber-300'
                      : 'text-stone-400 hover:text-stone-200'
                  }`}
                >
                  {tab.id === 'saved' && <Bookmark className="h-3 w-3" />}
                  {tab.id === 'visited' && <CheckCircle2 className="h-3 w-3" />}
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[11px] font-semibold tracking-wide text-stone-500 uppercase">
              Wing Night:
            </span>
            {DAY_PILLS.map((day) => {
              const active = filters.day === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => update({ day })}
                  className={`rounded-md px-2.5 py-1 text-xs font-bold transition ${
                    active
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-stone-950 shadow-sm'
                      : 'border border-stone-800 bg-[#0d0a08] text-stone-400 hover:border-orange-500/40 hover:text-amber-200'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-stone-400">
                {activeCity} Passport: <strong className="text-emerald-400">{visitedCount}/{totalCount}</strong>
              </span>
              <div className="h-1.5 w-20 overflow-hidden rounded-full bg-stone-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-orange-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
            <span className="font-medium text-stone-400">
              Showing <strong className="text-stone-200">{resultCount}</strong> of {totalCount}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
