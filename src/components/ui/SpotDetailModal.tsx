import { useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  BadgeCheck,
  Bookmark,
  Calendar,
  Camera,
  Check,
  CheckCircle2,
  ExternalLink,
  Flame,
  MapPin,
  Send,
  Share2,
  Star,
  X,
} from 'lucide-react';
import { APP_CONFIG } from '../../data/config';
import type {
  CommunityReview,
  HeatLevel,
  WingChecklist,
  WingSpot,
  WingStyle,
} from '../../types/wing';
import { compressWingPhoto } from '../../utils/imageCompress';
import { getAggregateRatings, getPricePerWing } from '../../utils/scoring';
import { getSpotImageUrl } from '../../utils/spotImages';
import { reviewSubmissionSchema } from '../../lib/validation';

interface SpotDetailModalProps {
  spot: WingSpot;
  isSaved: boolean;
  isVisited: boolean;
  onToggleSaved: (spotId: string) => void;
  onToggleVisited: (spotId: string) => void;
  onClose: () => void;
  onAddReview: (review: Omit<CommunityReview, 'id' | 'createdAt'>) => void;
  onSuccessSound: () => void;
}

const EMPTY_CHECKLIST: WingChecklist = {
  blueCheese: false,
  celery: false,
  flatsDrums: false,
  staysCrispy: false,
  evenSauce: false,
  worthDrive: false,
};

export function SpotDetailModal({
  spot,
  isSaved,
  isVisited,
  onToggleSaved,
  onToggleVisited,
  onClose,
  onAddReview,
  onSuccessSound,
}: SpotDetailModalProps) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const [author, setAuthor] = useState('');
  const [crispiness, setCrispiness] = useState(8.5);
  const [sauceHeat, setSauceHeat] = useState(8.5);
  const [value, setValue] = useState(8.5);
  const [heatLevel, setHeatLevel] = useState<HeatLevel>(3);
  const [checklist, setChecklist] = useState<WingChecklist>(EMPTY_CHECKLIST);
  const [favoriteSauce, setFavoriteSauce] = useState(spot.sauces[0] || 'Buffalo Hot');
  const [style, setStyle] = useState<WingStyle>(spot.styles[0] || 'Bone-In');
  const [note, setNote] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const ratings = getAggregateRatings(spot);
  const ppw = getPricePerWing(spot);

  useGSAP(
    () => {
      if (!panelRef.current) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) return;
      gsap.fromTo(
        panelRef.current,
        { opacity: 0, y: 24, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: APP_CONFIG.animation.modalDuration,
          ease: 'power3.out',
        }
      );
    },
    { scope: panelRef }
  );

  const toggleCheck = (key: keyof WingChecklist) => {
    setChecklist((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoError('');
    try {
      const compressed = await compressWingPhoto(file, 720);
      setPhotoDataUrl(compressed);
    } catch {
      setPhotoError('Could not process that image.');
    }
  };

  const handleShareSpot = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}?spot=${encodeURIComponent(spot.id)}`;
    const shareText = `${spot.name} (${ratings.overall.toFixed(1)}/10 - Crisp ${ratings.crispiness.toFixed(1)}, Sauce ${ratings.sauceHeat.toFixed(1)}, Value ${ratings.value.toFixed(1)}) on Wing Tracker: ${shareUrl}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: spot.name, text: shareText, url: shareUrl });
      } else {
        await navigator.clipboard.writeText(shareText);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // User dismissed share sheet
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = reviewSubmissionSchema.safeParse({
      spotId: spot.id,
      author,
      crispiness,
      sauceHeat,
      value,
      heatLevel,
      checklist,
      photoDataUrl,
      favoriteSauce,
      style,
      note,
    });
    if (!parsed.success) {
      setPhotoError(parsed.error.issues[0]?.message ?? 'Please check your review fields.');
      return;
    }
    setPhotoError('');
    onAddReview(parsed.data);
    onSuccessSound();
    setNote('');
    setPhotoDataUrl(undefined);
    setChecklist(EMPTY_CHECKLIST);
    setSubmitted(true);
    window.setTimeout(() => setSubmitted(false), 2600);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-orange-900/60 bg-[#130e0c] shadow-2xl"
      >
        <div className="relative h-44 w-full overflow-hidden bg-stone-900">
          <img
            src={getSpotImageUrl(spot)}
            alt={`${spot.name} wings and pub`}
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#130e0c] via-[#130e0c]/30 to-transparent" />
          <div className="absolute top-3 left-3 flex gap-2">
            <button
              type="button"
              onClick={() => onToggleSaved(spot.id)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold backdrop-blur-sm transition ${
                isSaved
                  ? 'border-amber-400 bg-amber-500 text-stone-950'
                  : 'border-stone-700 bg-black/75 text-stone-200 hover:border-amber-400'
              }`}
            >
              <Bookmark className="h-3.5 w-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              {isSaved ? 'Saved' : 'Save'}
            </button>
            <button
              type="button"
              onClick={() => onToggleVisited(spot.id)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold backdrop-blur-sm transition ${
                isVisited
                  ? 'border-emerald-400 bg-emerald-500 text-stone-950'
                  : 'border-stone-700 bg-black/75 text-stone-200 hover:border-emerald-400'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {isVisited ? 'Visited' : 'Mark Visited'}
            </button>
            <button
              type="button"
              onClick={handleShareSpot}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-700 bg-black/75 px-2.5 py-1 text-xs font-bold text-stone-200 backdrop-blur-sm transition hover:border-amber-400 hover:text-amber-300"
            >
              {copiedLink ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Share2 className="h-3.5 w-3.5" />}
              {copiedLink ? 'Copied!' : 'Share'}
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute top-3 right-3 rounded-lg border border-stone-700/80 bg-black/75 p-1.5 text-stone-200 backdrop-blur-sm hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4 border-b border-stone-800 pb-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-black text-amber-50">{spot.name}</h2>
                {spot.verifiedPartner && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/35 bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                    <BadgeCheck className="h-3.5 w-3.5" /> Verified Partner
                  </span>
                )}
                <span className="rounded-lg border border-amber-500/35 bg-amber-500/15 px-2 py-0.5 text-sm font-black text-amber-300">
                  {ratings.overall.toFixed(1)} / 10
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-400">
                <MapPin className="h-3.5 w-3.5 text-orange-400" />
                {spot.address}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                {spot.orderPrice !== null && spot.wingCount !== null && (
                  <span className="rounded-md bg-stone-900 px-2 py-1 font-semibold text-emerald-400">
                    ${spot.orderPrice.toFixed(2)} for {spot.wingCount} wings
                    {ppw !== null ? ` ($${ppw.toFixed(2)}/wing)` : ''}
                  </span>
                )}
                {spot.mapsUrl && (
                  <a
                    href={spot.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md border border-stone-700 bg-stone-900 px-2 py-1 font-semibold text-stone-200 hover:border-amber-500/50 hover:text-amber-300"
                  >
                    Google Maps <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {spot.orderUrl && (
                  <a
                    href={spot.orderUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-orange-500 to-amber-500 px-2.5 py-1 font-bold text-stone-950 hover:brightness-110"
                  >
                    Order / Menu <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>

          {spot.wingNightDeal && (
            <div className="mt-4 flex items-center gap-2 rounded-xl border border-orange-500/25 bg-orange-950/35 px-3 py-2 text-xs text-amber-200">
              <Calendar className="h-4 w-4 shrink-0 text-orange-400" />
              <span>
                <strong className="text-amber-300">
                  Wing Night ({spot.wingNightDays.join(', ')}):
                </strong>{' '}
                {spot.wingNightDeal}
              </span>
            </div>
          )}

          {spot.founderNote && (
            <p className="mt-3 rounded-xl border border-stone-800 bg-[#1a1411] px-3 py-2.5 text-xs leading-relaxed text-stone-300">
              <strong className="text-amber-300">Scout Note:</strong> {spot.founderNote}
            </p>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2.5">
            {[
              { label: 'Crispiness', val: ratings.crispiness, tone: 'text-amber-300' },
              { label: 'Sauce & Heat', val: ratings.sauceHeat, tone: 'text-red-400' },
              { label: 'Value', val: ratings.value, tone: 'text-emerald-400' },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-stone-800 bg-[#1a1411] p-3 text-center"
              >
                <div className={`text-lg font-black ${item.tone}`}>{item.val.toFixed(1)}</div>
                <div className="text-[11px] font-medium text-stone-400">{item.label}</div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-5 space-y-3 rounded-xl border border-stone-800 bg-[#181210] p-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-amber-50">
                <Star className="h-4 w-4 text-amber-400" />
                Rate These Wings
              </h3>
              {submitted && (
                <span className="text-xs font-semibold text-emerald-400">
                  Review saved & marked Visited!
                </span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { label: 'Crispiness', val: crispiness, set: setCrispiness },
                { label: 'Sauce & Heat', val: sauceHeat, set: setSauceHeat },
                { label: 'Value', val: value, set: setValue },
              ].map((slider) => (
                <label key={slider.label} className="block space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-stone-400">{slider.label}</span>
                    <span className="font-bold text-amber-300">{slider.val.toFixed(1)}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={0.5}
                    value={slider.val}
                    onChange={(e) => slider.set(Number(e.target.value))}
                    className="w-full accent-orange-500"
                  />
                </label>
              ))}
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-400">Heat Level</span>
              <div className="flex flex-wrap gap-1.5">
                {([1, 2, 3, 4, 5] as HeatLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setHeatLevel(lvl)}
                    className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                      heatLevel === lvl
                        ? 'bg-red-600 text-white'
                        : 'border border-stone-800 bg-[#0d0a08] text-stone-400 hover:border-red-500/40'
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    {APP_CONFIG.heatLabels[lvl]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-stone-400">Wing Checklist</span>
              <div className="flex flex-wrap gap-1.5">
                {APP_CONFIG.checklistLabels.map(({ key, label }) => {
                  const active = checklist[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => toggleCheck(key)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        active
                          ? 'border border-amber-400/50 bg-amber-500/20 text-amber-200'
                          : 'border border-stone-800 bg-[#0d0a08] text-stone-400 hover:text-stone-200'
                      }`}
                    >
                      {active ? '✓ ' : '+ '}
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                maxLength={40}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Your handle (optional)"
                className="rounded-lg border border-stone-800 bg-[#0d0a08] px-2.5 py-1.5 text-xs text-stone-100 placeholder-stone-500 focus:border-orange-500/60 focus:outline-none"
              />
              <select
                value={favoriteSauce}
                onChange={(e) => setFavoriteSauce(e.target.value)}
                className="rounded-lg border border-stone-800 bg-[#0d0a08] px-2.5 py-1.5 text-xs text-stone-100 focus:border-orange-500/60 focus:outline-none"
              >
                {spot.sauces.map((s) => (
                  <option key={s} value={s} className="bg-stone-900">
                    Sauce: {s}
                  </option>
                ))}
              </select>
              <select
                value={style}
                onChange={(e) => setStyle(e.target.value as WingStyle)}
                className="rounded-lg border border-stone-800 bg-[#0d0a08] px-2.5 py-1.5 text-xs text-stone-100 focus:border-orange-500/60 focus:outline-none"
              >
                {spot.styles.map((st) => (
                  <option key={st} value={st} className="bg-stone-900">
                    Style: {st}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-700 bg-[#0d0a08] px-2.5 py-1.5 text-xs font-semibold text-stone-300 hover:border-amber-500/50 hover:text-amber-200">
                <Camera className="h-3.5 w-3.5 text-amber-400" />
                {photoDataUrl ? 'Change Wing Photo' : 'Add Wing Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
              </label>
              {photoDataUrl && (
                <div className="flex items-center gap-2">
                  <img
                    src={photoDataUrl}
                    alt="Wing upload preview"
                    className="h-8 w-12 rounded object-cover border border-amber-500/40"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoDataUrl(undefined)}
                    className="text-[11px] text-stone-400 hover:text-red-400"
                  >
                    Remove
                  </button>
                </div>
              )}
              {photoError && <span className="text-[11px] text-red-400">{photoError}</span>}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                maxLength={220}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Tasting notes (crunch level, sauce heat, best night to go)..."
                className="flex-1 rounded-lg border border-stone-800 bg-[#0d0a08] px-3 py-2 text-xs text-stone-100 placeholder-stone-500 focus:border-orange-500/60 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-orange-500 to-amber-500 px-3.5 py-2 text-xs font-black text-stone-950 transition hover:brightness-110"
              >
                <Send className="h-3.5 w-3.5" />
                Post
              </button>
            </div>
          </form>

          <div className="mt-5 space-y-2.5">
            <h3 className="text-xs font-bold tracking-wide text-stone-400 uppercase">
              Community Reviews ({spot.reviews.length})
            </h3>
            {spot.reviews.length === 0 ? (
              <p className="rounded-xl border border-stone-800/70 bg-[#181210] p-3 text-xs text-stone-500">
                No community reviews yet. Be the first to score crispiness, sauce heat, and value above.
              </p>
            ) : (
              spot.reviews.map((rev) => {
                const checkedTags = rev.checklist
                  ? APP_CONFIG.checklistLabels.filter((item) => rev.checklist?.[item.key])
                  : [];
                return (
                  <div
                    key={rev.id}
                    className="rounded-xl border border-stone-800/80 bg-[#181210] p-3 text-xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-amber-50">{rev.author}</span>
                      <span className="text-[11px] text-stone-500">
                        {rev.style} · {rev.favoriteSauce}
                        {rev.heatLevel ? ` · ${APP_CONFIG.heatLabels[rev.heatLevel]}` : ''} ·{' '}
                        {rev.createdAt}
                      </span>
                    </div>
                    <p className="mt-1.5 text-stone-300">{rev.note}</p>
                    {rev.photoDataUrl && (
                      <img
                        src={rev.photoDataUrl}
                        alt={`${spot.name} community wing photo`}
                        loading="lazy"
                        className="mt-2 max-h-44 w-full rounded-lg border border-stone-800 object-cover"
                      />
                    )}
                    {checkedTags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {checkedTags.map((tag) => (
                          <span
                            key={tag.key}
                            className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-200"
                          >
                            ✓ {tag.label}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex gap-3 text-[11px] font-semibold">
                      <span className="text-amber-300">Crisp {rev.crispiness.toFixed(1)}</span>
                      <span className="text-red-400">Sauce {rev.sauceHeat.toFixed(1)}</span>
                      <span className="text-emerald-400">Value {rev.value.toFixed(1)}</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
