import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import 'leaflet/dist/leaflet.css';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const CHENNAI_CENTER = [13.0827, 80.2707];

function isValidCoords(coords) {
  return (
    coords &&
    Number.isFinite(Number(coords.lat)) &&
    Number.isFinite(Number(coords.lng))
  );
}

function toLatLng(coords) {
  return [Number(coords.lat), Number(coords.lng)];
}

function FitBounds({ positions }) {
  const map = useMap();

  useEffect(() => {
    if (!positions.length) {
      return;
    }
    map.fitBounds(positions, { padding: [48, 48], maxZoom: 13 });
  }, [map, positions]);

  return null;
}

export function RideMap({
  pickup,
  destination,
  pickupCoords,
  destinationCoords,
  className = '',
}) {
  const hasPickup = isValidCoords(pickupCoords);
  const hasDestination = isValidCoords(destinationCoords);

  if (!hasPickup || !hasDestination) {
    return (
      <div
        className={[
          'flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 text-center text-sm text-slate-500 sm:h-56',
          className,
        ]
          .filter(Boolean)
          .join(' ')}
        role="status"
      >
        Map unavailable for this route — coordinates could not be resolved.
      </div>
    );
  }

  const pickupLatLng = toLatLng(pickupCoords);
  const destinationLatLng = toLatLng(destinationCoords);
  const positions = [pickupLatLng, destinationLatLng];

  return (
    <div
      className={[
        'overflow-hidden rounded-2xl border border-slate-200 shadow-sm',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <MapContainer
        center={CHENNAI_CENTER}
        zoom={11}
        scrollWheelZoom={false}
        className="h-48 w-full z-0 sm:h-56"
        aria-label={`Map from ${pickup || 'pickup'} to ${destination || 'destination'}`}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={pickupLatLng}>
          <Popup>
            <span className="font-semibold">Pickup</span>
            {pickup ? <br /> : null}
            {pickup}
          </Popup>
        </Marker>
        <Marker position={destinationLatLng}>
          <Popup>
            <span className="font-semibold">Destination</span>
            {destination ? <br /> : null}
            {destination}
          </Popup>
        </Marker>
        <Polyline positions={positions} pathOptions={{ color: '#f59e0b', weight: 4 }} />
        <FitBounds positions={positions} />
      </MapContainer>
    </div>
  );
}
