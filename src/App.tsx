import { useEffect, useMemo, useRef } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { APP_CONFIG } from './data/config';
import { useSoundEffects } from './hooks/useSoundEffects';
import { useWingTracker } from './hooks/useWingTracker';
import { useUiStore } from './stores/useUiStore';
import { getTodayDay } from './utils/scoring';
import { DevPanelModal } from './components/ui/DevPanelModal';
import { FeaturedDealBanner } from './components/ui/FeaturedDealBanner';
import { FilterBar } from './components/ui/FilterBar';
import { HeaderBar } from './components/ui/HeaderBar';
import { RankingsBoard } from './components/ui/RankingsBoard';
import { SpotCard } from './components/ui/SpotCard';
import { SpotDetailModal } from './components/ui/SpotDetailModal';
import { WingMap } from './components/ui/WingMap';
import { WingSpinnerModal } from './components/ui/WingSpinnerModal';

export function App() {
  const {
    spots,
    allSpots,
    allSpotsCount,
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
    devCustomSpotIds,
    searchZip,
    zipStatus,
    isSearchingZip,
  } = useWingTracker();

  const { muted, toggleMute, playTick, playSpinTick, playSuccess } = useSoundEffects();
  const viewMode = useUiStore((s) => s.viewMode);
  const modalSpotId = useUiStore((s) => s.modalSpotId);
  const spinnerOpen = useUiStore((s) => s.spinnerOpen);
  const devPanelOpen = useUiStore((s) => s.devPanelOpen);
  const setViewMode = useUiStore((s) => s.setViewMode);
  const setModalSpotId = useUiStore((s) => s.setModalSpotId);
  const setSpinnerOpen = useUiStore((s) => s.setSpinnerOpen);
  const setDevPanelOpen = useUiStore((s) => s.setDevPanelOpen);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    document.title = `${activeCity} Wing Tracker V2 - Community Wing Guide`;
  }, [activeCity]);

  // Open shared deep links (?spot=<id>) directly into the spot modal
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedSpotId = params.get('spot');
    if (sharedSpotId && allSpots.some((s) => s.id === sharedSpotId)) {
      setSelectedSpotId(sharedSpotId);
      setModalSpotId(sharedSpotId);
    }
  }, [allSpots, setSelectedSpotId]);

  // Private owner shortcut: Ctrl+Shift+D opens the Owner Dev Panel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'd') {
        e.preventDefault();
        useUiStore.getState().toggleDevPanel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const tonightCount = useMemo(() => {
    const today = getTodayDay();
    return allSpots.filter((s) => s.wingNightDays.includes(today)).length;
  }, [allSpots]);

  const citySavedCount = useMemo(
    () => allSpots.filter((s) => savedIds.includes(s.id)).length,
    [allSpots, savedIds]
  );

  const cityVisitedCount = useMemo(
    () => allSpots.filter((s) => visitedIds.includes(s.id)).length,
    [allSpots, visitedIds]
  );

  const featuredPartnerSpot = useMemo(
    () => allSpots.find((s) => s.featuredDeal && (s.featuredDealText || s.wingNightDeal)) ?? null,
    [allSpots]
  );

  const modalSpot = useMemo(
    () => (modalSpotId ? allSpots.find((s) => s.id === modalSpotId) ?? selectedSpot : null),
    [modalSpotId, allSpots, selectedSpot]
  );

  useGSAP(
    () => {
      if (!listRef.current || viewMode !== 'list') return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      const cards = listRef.current.querySelectorAll('.wing-card');
      if (!cards.length) return;
      gsap.fromTo(
        cards,
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.35,
          stagger: APP_CONFIG.animation.cardStagger,
          ease: 'power3.out',
          overwrite: 'auto',
        }
      );
    },
    {
      scope: listRef,
      dependencies: [
        viewMode,
        spots.length,
        filters.day,
        filters.style,
        filters.passport,
        filters.sortBy,
      ],
    }
  );

  const handleSelectSpot = (spotId: string) => {
    playTick();
    setSelectedSpotId(spotId);
    setModalSpotId(spotId);
  };

  return (
    <div className="flex min-h-screen flex-col text-stone-100">
      <HeaderBar
        activeCity={activeCity}
        zip={filters.zip}
        zipStatus={zipStatus}
        isSearchingZip={isSearchingZip}
        viewMode={viewMode}
        muted={muted}
        tonightCount={tonightCount}
        onSearchZip={(z) => {
          playTick();
          void searchZip(z);
        }}
        onViewModeChange={(mode) => {
          playTick();
          setViewMode(mode);
        }}
        onToggleMute={toggleMute}
        onJumpToTonight={() => {
          playTick();
          setFilters((prev) => ({
            ...prev,
            day: prev.day === 'Today' ? 'All' : 'Today',
          }));
        }}
        onOpenSpinner={() => {
          playTick();
          setSpinnerOpen(true);
        }}
        onOpenDevPanel={() => {
          playTick();
          setDevPanelOpen(true);
        }}
      />

      <FilterBar
        activeCity={activeCity}
        filters={filters}
        resultCount={spots.length}
        totalCount={allSpotsCount}
        savedCount={citySavedCount}
        visitedCount={cityVisitedCount}
        onChange={setFilters}
        onTick={playTick}
      />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-4 p-4">
        {featuredPartnerSpot && viewMode === 'list' && (
          <FeaturedDealBanner spot={featuredPartnerSpot} onOpenSpot={handleSelectSpot} />
        )}
        {viewMode === 'list' && (
          <div
            ref={listRef}
            className="grid flex-1 grid-cols-1 content-start gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {spots.length === 0 ? (
              <div className="col-span-full rounded-2xl border border-stone-800 bg-[#15100e] p-8 text-center">
                <p className="text-sm font-semibold text-stone-200">
                  No wing spots match your current filters.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      query: '',
                      day: 'All',
                      style: 'All',
                      passport: 'all',
                      wingNightOnly: false,
                    }))
                  }
                  className="mt-3 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-1.5 text-xs font-black text-stone-950 hover:brightness-110"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              spots.map((spot) => (
                <SpotCard
                  key={spot.id}
                  spot={spot}
                  isSelected={spot.id === selectedSpot?.id}
                  isSaved={savedIds.includes(spot.id)}
                  isVisited={visitedIds.includes(spot.id)}
                  onSelect={handleSelectSpot}
                  onToggleSaved={(id) => {
                    playTick();
                    toggleSaved(id);
                  }}
                  onToggleVisited={(id) => {
                    playTick();
                    toggleVisited(id);
                  }}
                />
              ))
            )}
          </div>
        )}

        {viewMode === 'map' && (
          <div className="h-[calc(100vh-195px)] min-h-[460px] w-full">
            <WingMap
              spots={spots}
              selectedSpotId={selectedSpot?.id ?? null}
              onSelectSpot={handleSelectSpot}
            />
          </div>
        )}

        {viewMode === 'rankings' && (
          <RankingsBoard
            activeCity={activeCity}
            spots={spots}
            visitedIds={visitedIds}
            onSelectSpot={handleSelectSpot}
            onTick={playTick}
          />
        )}
      </main>

      {modalSpot && (
        <SpotDetailModal
          spot={modalSpot}
          isSaved={savedIds.includes(modalSpot.id)}
          isVisited={visitedIds.includes(modalSpot.id)}
          onToggleSaved={(id) => {
            playTick();
            toggleSaved(id);
          }}
          onToggleVisited={(id) => {
            playTick();
            toggleVisited(id);
          }}
          onClose={() => setModalSpotId(null)}
          onAddReview={addReview}
          onSuccessSound={playSuccess}
        />
      )}

      {spinnerOpen && spots.length > 0 && (
        <WingSpinnerModal
          spots={spots}
          onClose={() => setSpinnerOpen(false)}
          onSelectWinner={handleSelectSpot}
          onSpinTick={playSpinTick}
          onSuccessSound={playSuccess}
        />
      )}

      {devPanelOpen && (
        <DevPanelModal
          activeCity={activeCity}
          activeZip={filters.zip}
          spots={allSpots}
          customSpotIds={devCustomSpotIds}
          onSaveSpot={saveDevSpot}
          onDeleteCustomSpot={deleteDevCustomSpot}
          onClose={() => setDevPanelOpen(false)}
        />
      )}
    </div>
  );
}
