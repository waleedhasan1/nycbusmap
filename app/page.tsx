// app/page.tsx
'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';

// Import Leaflet CSS
import 'leaflet/dist/leaflet.css';

// Import all Leaflet components dynamically
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
) as any;

const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
) as any;

const GeoJSON = dynamic(
  () => import('react-leaflet').then((mod) => mod.GeoJSON),
  { ssr: false }
) as any;

const CircleMarker = dynamic(
  () => import('react-leaflet').then((mod) => mod.CircleMarker),
  { ssr: false }
) as any;

const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
) as any;

export default function Home() {
  const [boroughs, setBoroughs] = useState<any>(null);
  const [subwayStops, setSubwayStops] = useState<any>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    
    fetch('/boroughs.geojson')
      .then((res) => res.json())
      .then((data) => setBoroughs(data))
      .catch((err) => console.error('Error loading boroughs:', err));

    fetch('/subway_stops.geojson')
      .then((res) => res.json())
      .then((data) => {
        console.log('Loaded subway stops:', data.features?.length);
        setSubwayStops(data);
      })
      .catch((err) => console.error('Error loading subway stops:', err));
  }, []);

  const boroughStyle = {
    fillColor: 'lightblue',
    color: 'navy',
    weight: 2,
    fillOpacity: 0.3
  };

  if (!isClient) {
    return (
      <div className="h-screen w-screen flex items-center justify-center">
        <div className="text-xl">Loading map...</div>
      </div>
    );
  }

  return (
    <main className="h-screen w-screen">
      <div className="absolute top-0 left-0 right-0 bg-blue-600 text-white p-4 shadow-lg z-[1000]">
        <h1 className="text-2xl font-bold">NYC Subway Tracker</h1>
        <p className="text-sm">
          {subwayStops ? `${subwayStops.features?.length || 0} Subway Stops` : 'Loading...'}
        </p>
      </div>

      <div className="h-full w-full pt-20">
        <MapContainer
          center={[40.7128, -74.0060]}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {boroughs && (
            <GeoJSON 
              data={boroughs} 
              style={boroughStyle}
            />
          )}

          {subwayStops && subwayStops.features?.map((feature: any, idx: number) => {
            const [lon, lat] = feature.geometry.coordinates;
            const stopName = feature.properties['Stop Name'] || 'Subway Stop';
            const stopId = feature.properties['Stop ID'] || idx.toString();
            
            return (
              <CircleMarker
                key={`stop-${idx}`}
                center={[lat, lon]}
                radius={6}
                fillColor="red"
                color="darkred"
                weight={2}
                fillOpacity={0.8}
              >
                <Popup>
                  <div style={{ minWidth: '200px' }}>
                    <h3 style={{ fontWeight: 'bold', marginBottom: '8px' }}>{stopName}</h3>
                    <p style={{ fontSize: '12px', color: '#666' }}>Stop ID: {stopId}</p>
                    <p style={{ fontSize: '14px', marginTop: '8px' }}>Click to see train times (coming soon)</p>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>
    </main>
  );
}