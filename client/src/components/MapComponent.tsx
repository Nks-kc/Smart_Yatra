import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Location } from '../types';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface MapComponentProps {
  center: Location;
  markers?: Array<{ location: Location; label: string; color?: string }>;
  height?: string;
  zoom?: number;
}

const MapComponent = ({ center, markers = [], height = '400px', zoom = 13 }: MapComponentProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.Marker[]>([]);

  useEffect(() => {
    if (!mapRef.current) return;

    // Initialize map only once
    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView(
        [center.latitude, center.longitude],
        zoom
      );

      // Add OpenStreetMap tiles (Free!)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(mapInstanceRef.current);
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!mapInstanceRef.current) return;

    const map = mapInstanceRef.current;

    // Clear existing markers
    markersLayerRef.current.forEach((marker) => {
      map.removeLayer(marker);
    });
    markersLayerRef.current = [];

    // Add center marker (your location)
    const blueIcon = L.divIcon({
      className: 'custom-div-icon',
      html: `<div style="
        background-color: #4F46E5;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      "></div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    const centerMarker = L.marker([center.latitude, center.longitude], { icon: blueIcon })
      .addTo(map)
      .bindPopup('<b>Your Location</b>');
    
    markersLayerRef.current.push(centerMarker);

    // Add additional markers
    markers.forEach((marker) => {
      const color = marker.color || '#10B981';
      const customIcon = L.divIcon({
        className: 'custom-div-icon',
        html: `<div style="
          background-color: ${color};
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
        "></div>`,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      });

      const mapMarker = L.marker([marker.location.latitude, marker.location.longitude], { icon: customIcon })
        .addTo(map)
        .bindPopup(`<b>${marker.label}</b>`);
      
      markersLayerRef.current.push(mapMarker);
    });

    // Update map center smoothly
    map.setView([center.latitude, center.longitude], zoom, {
      animate: true,
      duration: 0.5
    });
  }, [center, markers, zoom]);

  return (
    <div 
      ref={mapRef} 
      style={{ 
        height, 
        width: '100%', 
        borderRadius: '12px',
        overflow: 'hidden',
        zIndex: 1
      }}
    />
  );
};

export default MapComponent;
