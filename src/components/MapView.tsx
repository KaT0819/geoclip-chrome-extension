import { useEffect, useRef } from 'react';
import L from 'leaflet';

/**
 * MapView component: initializes and renders a Leaflet map centered at the given coordinates.
 */
export default function MapView({ lat, lng }: { lat: number; lng: number }) {
  // Ref to map container DOM element
  const mapRef = useRef<HTMLDivElement>(null);
  // Ref to Leaflet map instance to avoid re-initializing
  const mapInstance = useRef<L.Map | null>(null);
  // Ref to marker instance to manage marker state
  const markerRef = useRef<L.Marker | null>(null);

  // Initialize map and marker on mount; update view and marker when lat/lng change
  useEffect(() => {
    if (!mapRef.current) return;

    if (!mapInstance.current) {
      // Create the map instance and add OpenStreetMap tile layer
      mapInstance.current = L.map(mapRef.current).setView([lat, lng], 16);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(mapInstance.current);
    } else {
      // Update map center if it already exists
      mapInstance.current.setView([lat, lng], 16);
    }

    // Update marker position: remove existing marker and add a new one
    if (markerRef.current) {
      markerRef.current.remove();
    }
    markerRef.current = L.marker([lat, lng]).addTo(mapInstance.current!);
    mapInstance.current.invalidateSize();

    // Cleanup on unmount: remove marker and map instance
    return () => {
      if (markerRef.current) {
        markerRef.current.remove();
        markerRef.current = null;
      }
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, [lat, lng]);

  // Container for the Leaflet map
  return <div ref={mapRef} style={{ height: '400px', width: '100%' }} />;
}
