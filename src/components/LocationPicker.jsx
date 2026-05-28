import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in Leaflet + React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationPicker = ({ onLocationSelect, initialPos, height = "h-64" }) => {
  const [position, setPosition] = useState(initialPos || [12.9716, 77.5946]);
  const markerRef = React.useRef(null);
  
  const MapEvents = () => {
    const map = useMapEvents({
      click(e) {
        const { lat, lng } = e.latlng;
        setPosition([lat, lng]);
        onLocationSelect(lat, lng);
        map.flyTo(e.latlng, map.getZoom());
      },
    });
    return null;
  };

  const RecenterMap = ({ pos }) => {
    const map = useMap();
    useEffect(() => {
      if (pos) {
        map.flyTo(pos, map.getZoom(), { duration: 1.5 });
      }
    }, [pos]);
    return null;
  };

  useEffect(() => {
    if (initialPos && (initialPos[0] !== position[0] || initialPos[1] !== position[1])) {
      setPosition(initialPos);
    }
  }, [initialPos]);

  const eventHandlers = React.useMemo(
    () => ({
      dragend() {
        const marker = markerRef.current;
        if (marker != null) {
          const latLng = marker.getLatLng();
          setPosition([latLng.lat, latLng.lng]);
          onLocationSelect(latLng.lat, latLng.lng);
        }
      },
    }),
    [onLocationSelect],
  );

  return (
    <div className={`${height} w-full rounded-xl overflow-hidden border-2 border-primary/20 shadow-inner relative group`}>
      <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%', zIndex: 1 }} zoomControl={false}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        <MapEvents />
        <RecenterMap pos={position} />
        <Marker 
          draggable={true}
          eventHandlers={eventHandlers}
          position={position} 
          ref={markerRef}
        />
      </MapContainer>
      <div className="absolute top-4 right-4 z-[1000] pointer-events-none">
        <div className="bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-lg text-[10px] font-bold text-primary shadow-sm border border-primary/10">
          CLICK OR DRAG PIN
        </div>
      </div>
    </div>
  );
};

export default LocationPicker;
