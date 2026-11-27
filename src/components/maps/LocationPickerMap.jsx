import { useEffect, useMemo } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import { Crosshair } from 'lucide-react';
import { MATHURA_CENTER } from '../../data/mockData';
import { formatCoordinates } from '../../utils/formatters';

function createPinIcon(color = '#168C85') {
  return L.divIcon({
    className: 'civic-map-pin',
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="${color}"/>
      <circle cx="14" cy="14" r="5.5" fill="white"/>
    </svg>`,
  });
}

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function RecenterMap({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (typeof lat === 'number' && typeof lng === 'number') {
      map.setView([lat, lng], Math.max(map.getZoom(), 14), { animate: true });
    }
  }, [lat, lng, map]);
  return null;
}

function MapResizeFix() {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 150);
    return () => clearTimeout(timer);
  }, [map]);
  return null;
}

export default function LocationPickerMap({
  lat,
  lng,
  onSelectLocation,
  onUseCurrentLocation,
  locating = false,
  heightClass = 'h-72 sm:h-80',
}) {
  const markerIcon = useMemo(() => createPinIcon('#168C85'), []);
  const hasSelection = typeof lat === 'number' && typeof lng === 'number';
  const center = hasSelection ? [lat, lng] : [MATHURA_CENTER.lat, MATHURA_CENTER.lng];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#718096]">
          Click anywhere on the OpenStreetMap canvas to place the exact issue marker.
        </p>
        <button
          type="button"
          onClick={onUseCurrentLocation}
          disabled={locating}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#183153] bg-white border border-[#E3E8EF] rounded-lg hover:bg-[#F5F7FA] disabled:opacity-60 transition-colors whitespace-nowrap"
        >
          <Crosshair className="w-3.5 h-3.5 text-[#168C85]" />
          <span>{locating ? 'Detecting location...' : 'Use My Current Location'}</span>
        </button>
      </div>

      <div className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#E3E8EF] bg-[#EEF2F6]`}>
        <MapContainer
          center={center}
          zoom={14}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <MapResizeFix />
          <MapClickHandler onSelect={onSelectLocation} />
          {hasSelection && (
            <>
              <RecenterMap lat={lat} lng={lng} />
              <Marker position={[lat, lng]} icon={markerIcon} />
            </>
          )}
        </MapContainer>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-[#718096]">Latitude</span>
          <span className="font-mono font-medium text-[#183153] tabular-nums">
            {hasSelection ? `${lat.toFixed(6)}` : '—'}
          </span>
        </div>
        <div className="bg-[#F5F7FA] border border-[#E3E8EF] rounded-lg px-3.5 py-2.5 flex items-center justify-between">
          <span className="text-[#718096]">Longitude</span>
          <span className="font-mono font-medium text-[#183153] tabular-nums">
            {hasSelection ? `${lng.toFixed(6)}` : '—'}
          </span>
        </div>
      </div>

      {hasSelection && (
        <p className="text-xs text-[#27845B] font-medium tabular-nums">
          Selected coordinates: {formatCoordinates(lat, lng)}
        </p>
      )}
    </div>
  );
}
