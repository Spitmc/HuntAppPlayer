import "leaflet/dist/leaflet.css";
import Leaflet from "leaflet";
import { useEffect, useRef } from "react";

interface RiddleMapProps {
  label?: string;
  latitude: number;
  longitude: number;
}

const POINT_ZOOM = 16,
  // Same pin and colors as the map of the design application (riddle-entry controller)
  PIN = Leaflet.divIcon({
    className: "",
    html:
      '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="36" viewBox="0 0 24 32">' +
      '<path d="M12 1C5.9 1 1 5.9 1 12c0 8.3 11 19 11 19s11-10.7 11-19C23 5.9 18.1 1 12 1z" fill="#2dc19f" stroke="#1f8f76" stroke-width="2"/>' +
      '<circle cx="12" cy="12" r="4.5" fill="#1f8f76"/></svg>',
    iconAnchor: [14, 36],
    iconSize: [28, 36],
  });

function addTileLayer(map: Leaflet.Map) {
  Leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);
}

// The place to reach, with its name shown on hover
function addMarker(
  map: Leaflet.Map,
  center: Leaflet.LatLngTuple,
  label?: string,
) {
  const marker = Leaflet.marker(center, { icon: PIN, title: label ?? "" });
  if (typeof label === "string") {
    marker.bindTooltip(label);
  }
  marker.addTo(map);
}

function createMap(
  container: HTMLDivElement,
  { label, latitude, longitude }: RiddleMapProps,
) {
  const center: Leaflet.LatLngTuple = [latitude, longitude],
    map = Leaflet.map(container).setView(center, POINT_ZOOM);
  addTileLayer(map);
  addMarker(map, center, label);

  return map;
}

/**
 * Map of the place the players have to reach before answering a riddle.
 * Never used for a GPS riddle, whose place must stay hidden.
 * Loaded lazily, so Leaflet is only downloaded when it is shown.
 */
function RiddleMap({ label, latitude, longitude }: RiddleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current,
      map =
        container === null
          ? null
          : createMap(container, { label, latitude, longitude });

    // Needed with StrictMode, which mounts the component twice in development
    return () => {
      map?.remove();
    };
  }, [label, latitude, longitude]);

  return (
    <div
      aria-label={`Carte du lieu${typeof label === "string" ? ` : ${label}` : ""}`}
      className="isolate h-64 w-full rounded-2xl"
      ref={containerRef}
      role="region"
    />
  );
}

export default RiddleMap;
