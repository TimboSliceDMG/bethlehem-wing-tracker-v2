import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { APP_CONFIG } from '../../data/config';
import type { WingSpot } from '../../types/wing';
import { getAggregateRatings, getPricePerWing } from '../../utils/scoring';

interface WingMapProps {
  spots: WingSpot[];
  selectedSpotId: string | null;
  onSelectSpot: (spotId: string) => void;
}

export function WingMap({ spots, selectedSpotId, onSelectSpot }: WingMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [APP_CONFIG.defaultCenter.lat, APP_CONFIG.defaultCenter.lon],
      zoom: APP_CONFIG.defaultCenter.zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      className: 'dark-map-tiles',
      maxZoom: 19,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const bounds: L.LatLngTuple[] = [];

    for (const spot of spots) {
      if (spot.lat === null || spot.lon === null) continue;
      bounds.push([spot.lat, spot.lon]);
      const ratings = getAggregateRatings(spot);
      const ppw = getPricePerWing(spot);
      const active = spot.id === selectedSpotId;

      const icon = L.divIcon({
        className: 'wing-marker-wrapper',
        html: `<div style="
          display:flex;align-items:center;justify-content:center;
          width:${active ? 40 : 34}px;height:${active ? 40 : 34}px;
          border-radius:9999px;
          background:${active ? '#f59e0b' : '#1c1917'};
          color:${active ? '#0c0a09' : '#fbbf24'};
          border:2px solid ${active ? '#fef3c7' : '#f59e0b'};
          font-weight:800;font-size:12px;
          box-shadow:0 4px 14px rgba(0,0,0,0.55);
          cursor:pointer;
        ">${ratings.overall.toFixed(1)}</div>`,
        iconSize: [active ? 40 : 34, active ? 40 : 34],
        iconAnchor: [active ? 20 : 17, active ? 20 : 17],
      });

      const marker = L.marker([spot.lat, spot.lon], { icon }).addTo(layer);
      marker.bindTooltip(
        `${spot.name}${ppw !== null ? ` ($${ppw.toFixed(2)}/wing)` : ''}`,
        { direction: 'top', offset: [0, -16] }
      );
      marker.on('click', () => onSelectSpot(spot.id));
    }

    if (selectedSpotId) {
      const target = spots.find((s) => s.id === selectedSpotId);
      if (target && target.lat !== null && target.lon !== null) {
        map.flyTo([target.lat, target.lon], 14, { duration: 0.65 });
      }
    } else if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }, [spots, selectedSpotId, onSelectSpot]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-2xl border border-stone-800 bg-stone-900">
      <div ref={containerRef} className="h-full w-full min-h-[380px]" />
      <div className="pointer-events-none absolute right-3 bottom-3 z-[400] rounded-lg border border-stone-700/80 bg-stone-950/85 px-2.5 py-1 text-[11px] font-medium text-stone-300 backdrop-blur">
        Click any score pin to rate or inspect
      </div>
    </div>
  );
}
