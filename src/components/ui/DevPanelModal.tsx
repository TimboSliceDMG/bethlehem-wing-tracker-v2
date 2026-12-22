import { useState } from 'react';
import { Check, Copy, Plus, Save, Shield, Trash2, X } from 'lucide-react';
import { APP_CONFIG } from '../../data/config';
import type { WingNightDay, WingSpot, WingStyle } from '../../types/wing';

interface DevPanelModalProps {
  activeCity: string;
  activeZip: string;
  spots: WingSpot[];
  customSpotIds: string[];
  onSaveSpot: (spot: WingSpot, isNew: boolean) => void;
  onDeleteCustomSpot: (spotId: string) => void;
  onClose: () => void;
}

function makeEmptySpot(city: string, zip: string): WingSpot {
  return {
    id: `custom-${Date.now()}`,
    name: '',
    neighborhood: '',
    address: '',
    city,
    state: 'PA',
    zip,
    lat: APP_CONFIG.defaultCenter.lat,
    lon: APP_CONFIG.defaultCenter.lon,
    mapsUrl: '',
    orderPrice: 15.0,
    wingCount: 10,
    priceSource: 'Owner Dev Entry',
    styles: ['Bone-In', 'Boneless'],
    sauces: ['Mild', 'Hot', 'BBQ', 'Garlic Parm'],
    wingNightDays: [],
    wingNightDeal: '',
    founderScore: 8.5,
    founderNote: '',
    source: 'curated',
    lastUpdated: new Date().toISOString().slice(0, 10),
    baseRatings: { crispiness: 8.5, sauceHeat: 8.5, value: 8.5 },
    reviews: [],
  };
}

export function DevPanelModal({
  activeCity,
  activeZip,
  spots,
  customSpotIds,
  onSaveSpot,
  onDeleteCustomSpot,
  onClose,
}: DevPanelModalProps) {
  const [mode, setMode] = useState<'new' | 'edit'>('edit');
  const [selectedId, setSelectedId] = useState<string>(spots[0]?.id || '');
  const [draft, setDraft] = useState<WingSpot>(
    spots[0] ? { ...spots[0] } : makeEmptySpot(activeCity, activeZip)
  );
  const [saucesText, setSaucesText] = useState<string>((spots[0]?.sauces || []).join(', '));
  const [statusMsg, setStatusMsg] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const loadForEdit = (id: string) => {
    const found = spots.find((s) => s.id === id);
    if (!found) return;
    setMode('edit');
    setSelectedId(id);
    setDraft({ ...found });
    setSaucesText(found.sauces.join(', '));
    setStatusMsg('');
  };

  const startNew = () => {
    const blank = makeEmptySpot(activeCity, activeZip);
    setMode('new');
    setSelectedId('');
    setDraft(blank);
    setSaucesText(blank.sauces.join(', '));
    setStatusMsg('');
  };

  const toggleDay = (day: WingNightDay) => {
    setDraft((prev) => ({
      ...prev,
      wingNightDays: prev.wingNightDays.includes(day)
        ? prev.wingNightDays.filter((d) => d !== day)
        : [...prev.wingNightDays, day],
    }));
  };

  const toggleStyle = (style: WingStyle) => {
    setDraft((prev) => ({
      ...prev,
      styles: prev.styles.includes(style)
        ? prev.styles.filter((s) => s !== style)
        : [...prev.styles, style],
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setStatusMsg('Spot name is required.');
      return;
    }
    const cleanSauces = saucesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const finalSpot: WingSpot = {
      ...draft,
      name: draft.name.trim(),
      neighborhood: draft.neighborhood.trim() || draft.city,
      address: draft.address.trim() || `${draft.city}, ${draft.state} ${draft.zip}`,
      mapsUrl:
        draft.mapsUrl.trim() ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          `${draft.name.trim()} ${draft.address.trim() || draft.city}`
        )}`,
      sauces: cleanSauces.length ? cleanSauces : ['Mild', 'Hot', 'BBQ'],
      styles: draft.styles.length ? draft.styles : ['Bone-In'],
      lastUpdated: new Date().toISOString().slice(0, 10),
    };

    onSaveSpot(finalSpot, mode === 'new');
    setStatusMsg(mode === 'new' ? 'Added new spot locally!' : 'Saved edits locally!');
    if (mode === 'new') {
      setMode('edit');
      setSelectedId(finalSpot.id);
    }
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(draft, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatusMsg('Clipboard copy unavailable.');
    }
  };

  const isCustom = customSpotIds.includes(draft.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-orange-500/40 bg-[#14100e] p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-orange-400" />
            <div>
              <h2 className="text-base font-extrabold text-amber-50">Owner Dev Panel</h2>
              <p className="text-[11px] text-stone-400">
                Private editor (5-tap logo or Ctrl+Shift+D). Add or edit spots locally.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dev panel"
            className="rounded-lg border border-stone-800 bg-stone-900 p-1.5 text-stone-400 hover:text-stone-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <select
            value={mode === 'edit' ? selectedId : ''}
            onChange={(e) => loadForEdit(e.target.value)}
            aria-label="Select spot to edit"
            className="flex-1 rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 text-xs text-stone-100 focus:border-amber-500 focus:outline-none"
          >
            <option value="" disabled>
              Select an existing spot to edit...
            </option>
            {spots.map((s) => (
              <option key={s.id} value={s.id} className="bg-stone-900">
                {s.name} ({s.zip})
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={startNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-2 text-xs font-bold text-stone-950 hover:bg-amber-400"
          >
            <Plus className="h-3.5 w-3.5" /> New Spot
          </button>

          <button
            type="button"
            onClick={handleCopyJson}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-700 bg-stone-900 px-2.5 py-2 text-xs font-semibold text-stone-200 hover:border-amber-500/50"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'JSON'}
          </button>
        </div>

        <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
          <div className="grid gap-2.5 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-stone-400">Spot Name *</span>
              <input
                type="text"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Neighborhood</span>
              <input
                type="text"
                value={draft.neighborhood}
                onChange={(e) => setDraft({ ...draft, neighborhood: e.target.value })}
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-stone-400">Street Address</span>
              <input
                type="text"
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">City</span>
              <input
                type="text"
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">ZIP</span>
              <input
                type="text"
                maxLength={5}
                value={draft.zip}
                onChange={(e) => setDraft({ ...draft, zip: e.target.value.replace(/\D/g, '') })}
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-4">
            <label className="space-y-1">
              <span className="text-stone-400">Latitude</span>
              <input
                type="number"
                step="0.00001"
                value={draft.lat ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, lat: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Longitude</span>
              <input
                type="number"
                step="0.00001"
                value={draft.lon ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, lon: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Order Price ($)</span>
              <input
                type="number"
                step="0.01"
                value={draft.orderPrice ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    orderPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="space-y-1">
              <span className="text-stone-400">Wing Count</span>
              <input
                type="number"
                value={draft.wingCount ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    wingCount: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <div className="space-y-1">
            <span className="text-stone-400">Wing Night Days</span>
            <div className="flex flex-wrap gap-1.5">
              {APP_CONFIG.days.map((day) => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`rounded-md px-2.5 py-1 font-bold transition ${
                    draft.wingNightDays.includes(day)
                      ? 'bg-amber-500 text-stone-950'
                      : 'border border-stone-800 bg-stone-950 text-stone-400'
                  }`}
                >
                  {day}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-stone-400">Wing Night Deal</span>
            <input
              type="text"
              value={draft.wingNightDeal}
              onChange={(e) => setDraft({ ...draft, wingNightDeal: e.target.value })}
              placeholder="e.g. $0.75 traditional wings (5-9pm)"
              className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <div className="space-y-1">
            <span className="text-stone-400">Styles</span>
            <div className="flex flex-wrap gap-1.5">
              {APP_CONFIG.styles.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => toggleStyle(style)}
                  className={`rounded-md px-2 py-1 font-semibold transition ${
                    draft.styles.includes(style)
                      ? 'bg-orange-500 text-stone-950'
                      : 'border border-stone-800 bg-stone-950 text-stone-400'
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-stone-400">Sauces (comma-separated)</span>
            <input
              type="text"
              value={saucesText}
              onChange={(e) => setSaucesText(e.target.value)}
              className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-stone-400">Scout Note</span>
            <input
              type="text"
              value={draft.founderNote}
              onChange={(e) => setDraft({ ...draft, founderNote: e.target.value })}
              className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <div className="space-y-2.5 rounded-xl border border-amber-500/25 bg-amber-950/20 p-3">
            <div className="text-[11px] font-bold tracking-wide text-amber-300 uppercase">
              Partner &amp; Sponsorship Controls (Owner Only)
            </div>
            <div className="flex flex-wrap gap-4">
              <label className="flex cursor-pointer items-center gap-2 text-stone-200">
                <input
                  type="checkbox"
                  checked={Boolean(draft.verifiedPartner)}
                  onChange={(e) => setDraft({ ...draft, verifiedPartner: e.target.checked })}
                  className="accent-sky-400"
                />
                Verified Partner Badge
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-stone-200">
                <input
                  type="checkbox"
                  checked={Boolean(draft.featuredDeal)}
                  onChange={(e) => setDraft({ ...draft, featuredDeal: e.target.checked })}
                  className="accent-amber-500"
                />
                Featured Deal Banner (Top of List)
              </label>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <label className="space-y-1">
                <span className="text-stone-400">Featured Banner Deal Copy</span>
                <input
                  type="text"
                  value={draft.featuredDealText || ''}
                  onChange={(e) => setDraft({ ...draft, featuredDealText: e.target.value })}
                  placeholder="e.g. Tonight: $0.75 Jumbo Wings + $4 Drafts"
                  className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label className="space-y-1">
                <span className="text-stone-400">Direct Order / Menu URL</span>
                <input
                  type="url"
                  value={draft.orderUrl || ''}
                  onChange={(e) => setDraft({ ...draft, orderUrl: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-stone-800 bg-stone-950 px-2.5 py-1.5 text-stone-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-800 pt-3">
            <div className="flex items-center gap-2">
              {isCustom && mode === 'edit' && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteCustomSpot(draft.id);
                    startNew();
                    setStatusMsg('Deleted custom spot.');
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 font-bold text-red-300 hover:bg-red-500/25"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete
                </button>
              )}
              {statusMsg && <span className="font-semibold text-emerald-400">{statusMsg}</span>}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-2 font-black text-stone-950 shadow hover:brightness-110"
            >
              <Save className="h-4 w-4" />
              {mode === 'new' ? 'Add Spot' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
