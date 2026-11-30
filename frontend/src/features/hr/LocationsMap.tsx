import { useEffect, useMemo } from 'react';
import { CircleMarker, MapContainer, TileLayer, Tooltip, useMap } from 'react-leaflet';
import { latLngBounds, type LatLngTuple } from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { LocationPoint } from './api';

/** Fill colour of the map layer "Locations". */
const POINT_COLOR = '#ff2d55';

/** "Initial position based on results": the map shows all points of the current result. */
function FitToPoints({ positions }: { positions: LatLngTuple[] }) {
  const map = useMap();
  useEffect(() => {
    if (positions.length === 0) map.setView([20, 0], 2);
    else map.fitBounds(latLngBounds(positions), { padding: [40, 40], maxZoom: 12 });
  }, [map, positions]);
  return null;
}

interface LocationsMapProps {
  points: LocationPoint[];
  onSelect: (locationId: number) => void;
}

/**
 * Map region of page 11 with OpenStreetMap tiles (U10): one point per row with coordinates,
 * tooltip = address, a click opens the Location Form.
 */
export default function LocationsMap({ points, onSelect }: LocationsMapProps) {
  const located = useMemo(() => points.filter((point) => point.latitude != null && point.longitude != null && point.locationId != null), [points]);
  const positions = useMemo(() => located.map((point): LatLngTuple => [point.latitude!, point.longitude!]), [located]);
  return (
    <MapContainer center={[20, 0]} zoom={2} worldCopyJump scrollWheelZoom style={{ height: 640, width: '100%' }}>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitToPoints positions={positions} />
      {located.map((point, index) => (
        <CircleMarker
          // one row per department: a location with several departments gives several points
          key={`${point.locationId}-${index}`}
          center={[point.latitude!, point.longitude!]}
          radius={9}
          pathOptions={{ color: '#ffffff', weight: 2, fillColor: POINT_COLOR, fillOpacity: 1 }}
          eventHandlers={{ click: () => onSelect(point.locationId!) }}
        >
          <Tooltip>{point.tooltip}</Tooltip>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
