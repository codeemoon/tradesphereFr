import { useEffect } from 'react';
import L from 'leaflet';
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const outletMarkerIcon = L.divIcon({
  className: 'outlet-location-marker',
  html: '<div style="width:28px;height:28px;border:3px solid white;border-radius:50% 50% 50% 0;background:#0D9488;transform:rotate(-45deg);box-shadow:0 2px 8px #0f172a66"></div>',
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

function MapCenterUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
}

function MapClickHandler({ onLocationChange }) {
  useMapEvents({
    click(event) {
      onLocationChange(event.latlng);
    },
  });
  return null;
}

export default function OutletLocationMap({ latitude, longitude, onLocationChange }) {
  const center = [latitude, longitude];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200">
      <MapContainer center={center} zoom={16} scrollWheelZoom className="h-64 w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCenterUpdater center={center} />
        <MapClickHandler onLocationChange={onLocationChange} />
        <Marker
          position={center}
          icon={outletMarkerIcon}
          draggable
          eventHandlers={{
            dragend: (event) => {
              const { lat, lng } = event.target.getLatLng();
              onLocationChange({ lat, lng });
            },
          }}
        />
      </MapContainer>
      <p className="border-t border-slate-200 bg-white px-4 py-2.5 text-xs font-medium text-slate-600">
        Drag the marker or click the map to adjust the outlet location.
      </p>
      <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${latitude},${longitude}`)}`}
        target="_blank" rel="noreferrer"
        className="block border-t border-slate-100 bg-white px-4 py-2.5 text-xs font-bold text-[#0D9488] hover:text-[#0F766E]">
        Open this location in Google Maps
      </a>
    </div>
  );
}
