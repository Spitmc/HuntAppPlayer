import "leaflet/dist/leaflet.css";
import Leaflet from "leaflet";
import { useEffect, useRef } from "react";

interface RiddleMapProps {
  label?: string;
  latitude: number;
  longitude: number;
  radiusMeters?: number;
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

// The tolerance radius, the map is zoomed so that the whole circle is visible
function addToleranceCircle(
  map: Leaflet.Map,
  center: Leaflet.LatLngTuple,
  radiusMeters?: number,
) {
  if (typeof radiusMeters !== "number" || radiusMeters <= 0) {
    return;
  }

  const circle = Leaflet.circle(center, {
    color: "#1f8f76",
    fillColor: "#2dc19f",
    fillOpacity: 0.25,
    radius: radiusMeters,
    weight: 2,
  }).addTo(map);
  map.fitBounds(circle.getBounds(), { maxZoom: POINT_ZOOM, padding: [20, 20] });
}

function createMap(
  container: HTMLDivElement,
  { label, latitude, longitude, radiusMeters }: RiddleMapProps,
) {
  const center: Leaflet.LatLngTuple = [latitude, longitude],
    map = Leaflet.map(container).setView(center, POINT_ZOOM);
  addTileLayer(map);
  addMarker(map, center, label);
  addToleranceCircle(map, center, radiusMeters);

  return map;
}

/**
 * Map of a GPS riddle: the place to reach and its tolerance radius.
 * Loaded lazily, so Leaflet is only downloaded on a GPS riddle.
 */
function RiddleMap({
  label,
  latitude,
  longitude,
  radiusMeters,
}: RiddleMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current,
      map =
        container === null
          ? null
          : createMap(container, { label, latitude, longitude, radiusMeters });

    // Needed with StrictMode, which mounts the component twice in development
    return () => {
      map?.remove();
    };
  }, [label, latitude, longitude, radiusMeters]);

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
