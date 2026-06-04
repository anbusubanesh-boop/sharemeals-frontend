import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Filter, Layers, Navigation, Plus, Info, X, Heart, Users, Map as MapIcon, Loader2, Truck } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, Circle, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

// Component to dynamically update map center
const MapUpdater = ({ center, selectedPoint }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedPoint && selectedPoint.position && selectedPoint.deliveryPosition) {
      const bounds = L.latLngBounds([selectedPoint.position, selectedPoint.deliveryPosition]);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
    } else if (center) {
      map.flyTo(center, 14, { duration: 1.5 });
    }
  }, [center, selectedPoint, map]);
  return null;
};

// Custom icons using Lucide
const createCustomIcon = (type, status) => {
  let bgColor = '#2ecc71'; 
  let className = '';
  const s = (status || '').toLowerCase();

  if (type === 'ngo') {
    bgColor = '#3498db'; 
  } else if (s === 'needs_volunteer') {
    bgColor = '#f1c40f'; 
    className = 'marker-pulse-yellow';
  } else if (s === 'assigned') {
    bgColor = '#e67e22'; 
  } else if (s === 'picked_up') {
    bgColor = '#9b59b6'; 
  } else if (s === 'available') {
    className = 'marker-pulse-green';
  }

  const html = `
    <div class="${className}" style="background-color: ${bgColor}; color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3);">
      ${type === 'food' ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>' 
        : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>'}
    </div>
  `;
  return L.divIcon({
    html,
    className: 'custom-leaflet-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

const userIcon = L.divIcon({
  html: `<div style="background-color: #3b82f6; border: 3px solid white; width: 20px; height: 20px; border-radius: 50%; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);"></div>`,
  className: 'user-location-icon',
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

const createDeliveryIcon = () => {
  const html = `
    <div style="background-color: #e74c3c; color: white; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.3); border: 2px solid white;">
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
    </div>
  `;
  return L.divIcon({
    html,
    className: 'custom-leaflet-delivery-icon',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Haversine formula to calculate distance in km
const getDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
};

const LiveMap = () => {
  const location = useLocation();
  const { trackingDonation } = location.state || {};
  const [selectedPoint, setSelectedPoint] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [mapPoints, setMapPoints] = useState([]);
  const [showNearMe, setShowNearMe] = useState(false);
  const [userPos, setUserPos] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket } = useAuth() || {};
  const [routeCoords, setRouteCoords] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearchKeyPress = async (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      setIsSearching(true);
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`);
        const data = await res.json();
        if (data && data.length > 0) {
          const lat = parseFloat(data[0].lat);
          const lon = parseFloat(data[0].lon);
          setUserPos([lat, lon]);
          toast.success(`Centered map on: ${data[0].display_name.split(',')[0]}`, { icon: '📍' });
        } else {
          toast.error("Location not found");
        }
      } catch (err) {
        console.error("Geocoding search failed:", err);
        toast.error("Failed to search location");
      } finally {
        setIsSearching(false);
      }
    }
  };

  // Fetch real road route from OSRM when selectedPoint has a delivery destination
  useEffect(() => {
    if (selectedPoint && selectedPoint.deliveryPosition) {
      const fetchRoute = async () => {
        try {
          const start = selectedPoint.position;
          const end = selectedPoint.deliveryPosition;
          // OSRM expects longitude,latitude
          const res = await fetch(`https://router.project-osrm.org/route/v1/driving/${start[1]},${start[0]};${end[1]},${end[0]}?geometries=geojson`);
          const data = await res.json();
          if (data.routes && data.routes[0]) {
            // Convert back to latitude,longitude for Leaflet
            const coords = data.routes[0].geometry.coordinates.map(c => [c[1], c[0]]);
            setRouteCoords(coords);
          } else {
            setRouteCoords([start, end]);
          }
        } catch (error) {
          console.error("Error fetching route", error);
          setRouteCoords([selectedPoint.position, selectedPoint.deliveryPosition]);
        }
      };
      fetchRoute();
    } else {
      setRouteCoords([]);
    }
  }, [selectedPoint]);

  // Handle trackingDonation passed from Request page
  useEffect(() => {
    if (trackingDonation) {
      const pickupPos = trackingDonation.latitude && trackingDonation.longitude 
        ? [trackingDonation.latitude, trackingDonation.longitude]
        : [12.9716, 77.5946];
      
      const deliveryPos = trackingDonation.deliveryLatitude && trackingDonation.deliveryLongitude
        ? [trackingDonation.deliveryLatitude, trackingDonation.deliveryLongitude]
        : (trackingDonation.deliveryLocation ? [pickupPos[0] + 0.018, pickupPos[1] + 0.025] : null);

      const formattedPoint = {
        ...trackingDonation,
        id: trackingDonation._id,
        type: 'food',
        position: pickupPos,
        deliveryPosition: deliveryPos,
        title: trackingDonation.description || 'Donated Food',
        donorName: trackingDonation.donor ? 'Verified Donor' : 'Local Donor',
        distance: deliveryPos ? getDistance(pickupPos[0], pickupPos[1], deliveryPos[0], deliveryPos[1]).toFixed(1) : '0'
      };

      setSelectedPoint(formattedPoint);
      setUserPos(pickupPos);
      setLoading(false);
    }
  }, [trackingDonation]);

  // Listen for live rider tracking updates
  useEffect(() => {
    if (!socket) return;
    socket.on('riderLocation', (data) => {
      setMapPoints(prevPoints => prevPoints.map(p => {
        if (p.id === data.donationId) {
          const dist = getDistance(p.position[0], p.position[1], data.lat, data.lng).toFixed(1);
          // Assuming an average city speed of 20 km/h to calculate ETA in minutes
          const etaMins = Math.max(1, Math.round((dist / 20) * 60));
          return {
            ...p,
            position: [data.lat, data.lng],
            distance: dist,
            eta: etaMins
          };
        }
        return p;
      }));
    });
    return () => socket.off('riderLocation');
  }, [socket]);

  // Get live geolocation First
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserPos([pos.coords.latitude, pos.coords.longitude]);
          setLoading(false);
        },
        (err) => {
          console.warn('Geolocation blocked or failed. Using default location', err);
          setUserPos([12.9716, 77.5946]); // Bangalore default
          setLoading(false);
        }
      );
    } else {
      setUserPos([12.9716, 77.5946]);
      setLoading(false);
    }
  }, []);

  // Fetch points around the user location
  useEffect(() => {
    if (!userPos) return;

    const fetchDonations = async () => {
      try {
        const res = await fetch(`${API_URL}/api/donations`);
        if (!res.ok) throw new Error('Failed to fetch data');
        const data = await res.json();
        
        const points = data.map((item) => {
          let pos;
          if (item.latitude && item.longitude) {
            pos = [item.latitude, item.longitude];
          } else {
            const latOffset = (Math.random() - 0.5) * 0.15;
            const lngOffset = (Math.random() - 0.5) * 0.15;
            pos = [userPos[0] + latOffset, userPos[1] + lngOffset];
          }
          const dist = getDistance(userPos[0], userPos[1], pos[0], pos[1]).toFixed(1);

          return {
            ...item,
            id: item._id,
            type: 'food',
            position: pos,
            title: item.description || 'Donated Food',
            donorName: item.donor ? 'Verified Donor' : 'Local Donor',
            distance: dist
          };
        });
        // Fetch and geocode real registered NGOs
        let ngoPoints = [];
        try {
          const ngoRes = await fetch(`${API_URL}/api/ngos`);
          if (ngoRes.ok) {
            const ngoList = await ngoRes.json();
            ngoPoints = await Promise.all(ngoList.map(async (ngo, index) => {
              // Default fallback: offset from userPos to separate them
              let pos = [
                userPos[0] + (Math.sin(index + 1) * 0.03), 
                userPos[1] + (Math.cos(index + 1) * 0.03)
              ];
              if (ngo.location) {
                try {
                  const geoRes = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(ngo.location)}&limit=1`);
                  const geoData = await geoRes.json();
                  if (geoData && geoData.length > 0) {
                    pos = [parseFloat(geoData[0].lat), parseFloat(geoData[0].lon)];
                  }
                } catch (geoErr) {
                  console.warn(`Geocoding failed for NGO ${ngo.firstName} at ${ngo.location}:`, geoErr);
                }
              }
              const dist = getDistance(userPos[0], userPos[1], pos[0], pos[1]).toFixed(1);
              return {
                id: ngo._id,
                type: 'ngo',
                position: pos,
                title: `${ngo.firstName} ${ngo.lastName}`,
                donorName: 'NGO Partner',
                status: 'Active',
                distance: dist,
                location: ngo.location || 'Local NGO'
              };
            }));
          }
        } catch (ngoErr) {
          console.error('Failed to fetch NGOs:', ngoErr);
        }

        setMapPoints([...points, ...ngoPoints]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDonations();
  }, [userPos]);

  const filteredPoints = mapPoints.filter(p => {
    if (activeCategory !== 'all' && p.type !== activeCategory) return false;
    if (showNearMe && parseFloat(p.distance) > 5) return false;
    return true;
  });

  return (
    <div className="map-page pt-24 h-screen flex flex-col overflow-hidden relative">
      <div className="container py-2 flex items-center justify-between gap-4 absolute top-24 left-0 right-0 z-[1000] pointer-events-none">
        <div className="flex gap-2 pointer-events-auto">
          <div className="glass-card shadow-lg p-3 flex items-center gap-3 bg-white/90 backdrop-blur-md">
            {isSearching ? <Loader2 size={18} className="animate-spin text-primary" /> : <Search size={18} className="text-text-light" />}
            <input 
              type="text" 
              placeholder="Search area..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={handleSearchKeyPress}
              className="bg-transparent border-none outline-none font-semibold text-sm w-48" 
            />
          </div>
          <button 
            onClick={() => setShowNearMe(!showNearMe)}
            className={`glass-card shadow-lg p-3 flex items-center gap-2 transition-all backdrop-blur-md ${showNearMe ? 'bg-primary text-white border-primary' : 'bg-white/90 hover:bg-primary/10'}`}
            title="Within 5 km Radius"
          >
            <MapIcon size={18} />
            <span className="text-sm font-bold hidden md:inline">Near Me ({'<'}5km)</span>
          </button>
        </div>
        
        <div className="flex gap-2 pointer-events-auto">
          {['all', 'food', 'ngo'].map(cat => (
             <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`glass-card shadow-lg px-4 py-2 text-xs font-black uppercase tracking-wider transition-all border-none backdrop-blur-md ${activeCategory === cat ? 'bg-primary text-white' : 'bg-white/90 text-text-gray hover:bg-white'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 relative z-0">
        {loading || !userPos ? (
          <div className="flex w-full h-full items-center justify-center bg-gray-100">
            <div className="flex flex-col items-center text-primary">
              <Loader2 className="animate-spin mb-4" size={48} />
              <p className="font-bold">Locating you on the map...</p>
            </div>
          </div>
        ) : (
          <MapContainer center={userPos} zoom={13} style={{ height: '100%', width: '100%', zIndex: 0 }} zoomControl={false}>
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapUpdater center={userPos} selectedPoint={selectedPoint} />
            
            <Marker position={userPos} icon={userIcon}>
              <Popup><strong>You are here</strong></Popup>
            </Marker>

            {showNearMe && (
              <Circle center={userPos} pathOptions={{ color: '#2ecc71', fillColor: '#2ecc71', fillOpacity: 0.1 }} radius={5000} />
            )}

            {filteredPoints.map(point => (
              <Marker 
                key={point.id} 
                position={point.position} 
                icon={createCustomIcon(point.type, point.status)}
                eventHandlers={{
                  click: () => {
                    const pickupPos = point.position;
                    const deliveryPos = point.deliveryLatitude && point.deliveryLongitude
                      ? [point.deliveryLatitude, point.deliveryLongitude]
                      : (point.deliveryLocation ? [pickupPos[0] + 0.018, pickupPos[1] + 0.025] : null);
                    setSelectedPoint({
                      ...point,
                      deliveryPosition: deliveryPos
                    });
                  },
                }}
              />
            ))}

            {selectedPoint && selectedPoint.deliveryPosition && (
              <>
                <Polyline 
                  positions={routeCoords.length > 0 ? routeCoords : [selectedPoint.position, selectedPoint.deliveryPosition]} 
                  pathOptions={{ color: '#3b82f6', weight: 6, opacity: 0.8, lineCap: 'round', lineJoin: 'round' }} 
                />
                <Marker 
                  position={selectedPoint.deliveryPosition} 
                  icon={createDeliveryIcon()}
                >
                  <Popup><strong>Delivery Destination:</strong> {selectedPoint.deliveryLocation}</Popup>
                </Marker>
              </>
            )}
          </MapContainer>
        )}

        <AnimatePresence>
          {selectedPoint && (
            <motion.div 
              initial={{ y: 200, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 200, opacity: 0 }}
              className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] md:w-[400px] glass-card p-6 z-[2000] shadow-2xl bg-white/95 backdrop-blur-xl"
            >
              <div className="flex justify-between items-start mb-6">
                <div className={`p-3 rounded-xl ${selectedPoint.type === 'food' ? (selectedPoint.status === 'needs_volunteer' ? 'bg-yellow-100 text-yellow-700' : 'bg-primary/10 text-primary') : 'bg-secondary/10 text-secondary'}`}>
                  {selectedPoint.type === 'food' ? (selectedPoint.status === 'needs_volunteer' ? <Truck size={24} /> : <Heart size={24} />) : <Users size={24} />}
                </div>
                <button onClick={() => setSelectedPoint(null)} className="p-2 hover:bg-gray-100 rounded-full">
                  <X size={20} />
                </button>
              </div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xl font-black">{selectedPoint.title}</h3>
                {selectedPoint.status === 'needs_volunteer' && (
                  <span className="bg-yellow-100 text-yellow-700 text-[10px] font-black px-2 py-0.5 rounded uppercase">Needs Delivery</span>
                )}
              </div>
              <p className="text-sm font-bold text-text-gray mb-4">by {selectedPoint.donorName}</p>
              
              <div className="space-y-4 mb-8">
                <div className="flex items-start gap-3">
                  <div className="bg-bg-light p-2 rounded-lg text-text-light"><MapPin size={16} /></div>
                  <div className="text-xs font-semibold text-text-gray leading-normal">
                    <span className="text-primary font-black">{selectedPoint.distance} km</span> from your current location <br /> 
                    <span className="text-[10px] opacity-70">{selectedPoint.location || 'Local Pickup Point'}</span>
                  </div>
                </div>
                {selectedPoint.eta && (
                  <div className="flex items-start gap-3">
                    <div className="bg-bg-light p-2 rounded-lg text-text-light"><Clock size={16} /></div>
                    <div className="text-xs font-semibold text-text-gray leading-normal">
                      ETA: <span className="text-secondary font-black">{selectedPoint.eta} mins</span> (Live Tracking)
                    </div>
                  </div>
                )}
                {selectedPoint.deliveryLocation && (
                   <div className="flex items-start gap-3">
                   <div className="bg-bg-light p-2 rounded-lg text-text-light"><Navigation size={16} /></div>
                   <div className="text-xs font-semibold text-text-gray leading-normal">
                     Deliver to: <span className="text-primary font-black">{selectedPoint.deliveryLocation}</span>
                   </div>
                 </div>
                )}
                <div className="flex items-start gap-3">
                  <div className="bg-bg-light p-2 rounded-lg text-text-light"><Info size={16} /></div>
                  <div className="text-xs font-semibold text-text-gray leading-normal">
                    Status: <span className="text-primary font-bold uppercase">{(selectedPoint.status || '').replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button className="btn btn-primary flex-1 py-3 text-sm flex items-center justify-center gap-2">
                  <Navigation size={16} /> Navigate
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="absolute bottom-8 right-8 flex flex-col gap-2 z-[1000]">
          <button onClick={() => {
            if(navigator.geolocation) {
              navigator.geolocation.getCurrentPosition(pos => setUserPos([pos.coords.latitude, pos.coords.longitude]));
            }
          }} className="glass-card p-3 shadow-lg bg-white/90 hover:bg-white transition-all text-primary">
            <Navigation size={20} />
          </button>
          <button className="glass-card p-3 shadow-lg bg-white/90 hover:bg-white transition-all"><Layers size={20} /></button>
        </div>
      </div>
    </div>
  );
};

export default LiveMap;
