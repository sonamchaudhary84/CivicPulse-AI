import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet';
import { MATHURA_CENTER } from '../../data/mockData';
import { PriorityIndicator, StatusIndicator } from '../common/StatusBadge';

const PRIORITY_PIN_COLORS = {
  Critical: '#D94848',
  High: '#E58B35',
  Medium: '#D6A83E',
  Low: '#27845B',
};

function createPriorityIcon(priority) {
  const color = PRIORITY_PIN_COLORS[priority] || '#183153';
  return L.divIcon({
    className: 'civic-map-pin',
    iconSize: [28, 36],
    iconAnchor: [14, 36],
    popupAnchor: [0, -32],
    html: `<svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M14 0C6.268 0 0 6.268 0 14C0 24.5 14 36 14 36C14 36 28 24.5 28 14C28 6.268 21.732 0 14 0Z" fill="${color}" stroke="#FFFFFF" stroke-width="1.5"/>
      <circle cx="14" cy="14" r="5" fill="#FFFFFF"/>
    </svg>`,
  });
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

export default function AdminComplaintMapView({
  complaints = [],
  detailBasePath = '/admin/complaints',
  heightClass = 'h-[540px]',
}) {
  const navigate = useNavigate();

  const icons = useMemo(
    () => ({
      Critical: createPriorityIcon('Critical'),
      High: createPriorityIcon('High'),
      Medium: createPriorityIcon('Medium'),
      Low: createPriorityIcon('Low'),
    }),
    []
  );

  const validComplaints = complaints.filter(
    (c) => typeof c.location?.lat === 'number' && typeof c.location?.lng === 'number'
  );

  return (
    <div className={`w-full ${heightClass} rounded-xl overflow-hidden border border-[#E3E8EF] bg-[#EEF2F6]`}>
      <MapContainer
        center={[MATHURA_CENTER.lat, MATHURA_CENTER.lng]}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapResizeFix />
        {validComplaints.map((item) => (
          <Marker
            key={item.id}
            position={[item.location.lat, item.location.lng]}
            icon={icons[item.priority] || icons.Medium}
          >
            <Popup minWidth={230}>
              <div className="space-y-2 py-1 font-sans">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-semibold text-[#183153]">
                    {item.id}
                  </span>
                  <span className="text-xs text-[#718096]">{item.category}</span>
                </div>
                <p className="text-xs font-semibold text-[#263445] leading-snug m-0">
                  {item.title}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  <PriorityIndicator priority={item.priority} />
                  <StatusIndicator status={item.status} />
                </div>
                <p className="text-[11px] text-[#718096] leading-snug m-0">
                  {item.location.address}
                </p>
                <button
                  type="button"
                  onClick={() => navigate(`${detailBasePath}/${item.id}`)}
                  className="w-full mt-1 px-3 py-1.5 text-xs font-semibold text-white bg-[#183153] hover:bg-[#183153]/90 rounded-md transition-colors"
                >
                  View Details
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
