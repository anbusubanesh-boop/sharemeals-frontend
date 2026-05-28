import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Camera, MapPin, Clock, Info, CheckCircle2, Package, Layers, Map as MapIcon, LocateFixed } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LocationPicker from '../components/LocationPicker';
import { API_URL } from '../config';

const Donate = () => {
  const [submitted, setSubmitted] = useState(false);
  const { currentUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [formData, setFormData] = useState({
    foodType: 'veg',
    quantity: '',
    location: '',
    deliveryLocation: '',
    pickupWindowStart: '',
    pickupWindowEnd: '',
    preparedBy: '',
    preparedTime: '',
    spoilTime: '',
    description: '',
  });
  const [coords, setCoords] = useState({ latitude: null, longitude: null });
  const [imageFile, setImageFile] = useState(null);
  const fileInputRef = React.useRef(null);

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data.display_name) {
        setFormData(prev => ({ ...prev, location: data.display_name }));
      }
    } catch (err) {
      console.warn('Reverse geocoding failed', err);
    }
  };

  const forwardGeocode = async (address) => {
    if (!address || address.trim().length < 3) return;
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1`);
      const data = await response.json();
      if (data && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lng = parseFloat(data[0].lon);
        setCoords({ latitude: lat, longitude: lng });
      }
    } catch (err) {
      console.warn('Forward geocoding failed', err);
    }
  };

  const handleLocationSelect = (lat, lng) => {
    setCoords({ latitude: lat, longitude: lng });
    reverseGeocode(lat, lng);
  };

  useEffect(() => {
    if (!formData.location || formData.location.trim().length < 3) return;
    const delayDebounceFn = setTimeout(() => {
      forwardGeocode(formData.location);
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [formData.location]);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setCoords({ latitude, longitude });
        },
        (err) => console.warn('Geolocation disabled', err)
      );
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      setFormData(prev => ({
        ...prev,
        foodType: (currentUser.foodPreference && currentUser.foodPreference !== 'all') ? currentUser.foodPreference : 'veg',
        location: currentUser.location || ''
      }));
    }
  }, [currentUser]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const submitData = new FormData();
      Object.keys(formData).forEach(key => submitData.append(key, formData[key]));
      if (currentUser?._id) submitData.append('donorId', currentUser._id);
      if (imageFile) submitData.append('image', imageFile);
      if (coords.latitude) {
        submitData.append('latitude', coords.latitude);
        submitData.append('longitude', coords.longitude);
      }

      const response = await fetch(`${API_URL}/api/donations`, {
        method: 'POST',
        body: submitData
      });

      if (!response.ok) throw new Error('Failed to create donation');

      setSubmitted(true);
      setFormData({ foodType: 'veg', quantity: '', location: '', deliveryLocation: '', pickupWindowStart: '', pickupWindowEnd: '', preparedBy: '', preparedTime: '', spoilTime: '', description: '' });
      setImageFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="pt-32 pb-20 container flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="bg-primary/20 p-8 rounded-full text-primary mb-8"
        >
          <CheckCircle2 size={120} />
        </motion.div>
        <h1 className="text-4xl font-bold mb-4">Donation Received!</h1>
        <p className="text-text-gray text-lg max-w-md mb-8">
          Thank you for your generosity. Local NGOs and volunteers have been notified and will contact you for pickup shortly.
        </p>
        <button onClick={() => setSubmitted(false)} className="btn btn-primary px-8 py-3">
          Make Another Donation
        </button>
      </div>
    );
  }

  return (
    <div className="donate-page pt-32 pb-20">
      <div className="container max-w-4xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Donate <span className="text-primary">Excess Food</span></h1>
          <p className="text-text-gray text-lg">Your unused food could be someone else's meal. Simple steps, big difference.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left: Info Section */}
          <div className="md:col-span-1 flex flex-col gap-6">
            <div className="glass-card p-6 border-none shadow-sm">
              <h3 className="font-bold flex items-center gap-2 mb-4 text-primary">
                <Info size={18} /> Safety Guidelines
              </h3>
              <ul className="text-sm text-text-gray flex flex-col gap-3">
                <li className="flex gap-2"><span>✅</span> Food must be fresh and within 4h of preparation.</li>
                <li className="flex gap-2"><span>✅</span> Package tightly in containers/foil.</li>
                <li className="flex gap-2"><span>✅</span> Clearly mark veg/non-veg status.</li>
              </ul>
            </div>

            <div className="glass-card p-6 border-none shadow-sm bg-primary/5">
              <h3 className="font-bold flex items-center gap-2 mb-2">Need Help?</h3>
              <p className="text-sm text-text-gray mb-4">Questions about pickup or packaging?</p>
              <button className="text-primary text-sm font-bold flex items-center gap-1">
                Contact Support <Clock size={14} />
              </button>
            </div>
          </div>

          {/* Right: Donation Form */}
          <div className="md:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-card p-8 border-none"
            >
              {error && <div className="mb-4 p-4 text-sm font-semibold text-red-600 bg-red-100 rounded-xl border border-red-200">{error}</div>}
              <form onSubmit={handleSubmit} className="flex flex-col gap-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Food Category</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, foodType: 'veg' })}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-all ${formData.foodType === 'veg' ? 'border-primary bg-primary/10 text-primary font-bold' : 'border-border-color text-text-gray'}`}
                      >
                        <div className="w-3 h-3 rounded-full bg-green-500" /> Veg
                      </button>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, foodType: 'non-veg' })}
                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg border-2 transition-all ${formData.foodType === 'non-veg' ? 'border-danger/60 bg-danger/10 text-danger font-bold' : 'border-border-color text-text-gray'}`}
                      >
                        <div className="w-3 h-3 rounded-full bg-red-500" /> Non-Veg
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">Quantity</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="e.g. 5kg or 10 plates"
                        className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      />
                      <Layers className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-bold">Pickup Location</label>
                    <button
                      type="button"
                      onClick={() => {
                        if (navigator.geolocation) {
                          navigator.geolocation.getCurrentPosition((pos) => {
                            const { latitude, longitude } = pos.coords;
                            setCoords({ latitude, longitude });
                            reverseGeocode(latitude, longitude);
                          });
                        }
                      }}
                      className="text-[10px] font-bold text-primary flex items-center gap-1 hover:underline"
                    >
                      <LocateFixed size={12} /> Use My Current Location
                    </button>
                  </div>
                  <div className="relative mb-4">
                    <input
                      type="text"
                      required
                      placeholder="Street address / Landmark"
                      className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                      value={formData.location}
                      onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    />
                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                  </div>

                  <LocationPicker
                    onLocationSelect={handleLocationSelect}
                    initialPos={coords.latitude ? [coords.latitude, coords.longitude] : null}
                  />
                </div>


                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2">Prepared By</label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        placeholder="e.g. Home Cooked, Hotel Taj"
                        className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                        value={formData.preparedBy}
                        onChange={(e) => setFormData({ ...formData, preparedBy: e.target.value })}
                      />
                      <Info className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2">Upload Photo (Optional)</label>
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => setImageFile(e.target.files[0])}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl border-2 border-dashed transition-all ${imageFile ? 'border-primary bg-primary/5 text-primary' : 'border-border-color text-text-gray hover:border-primary hover:text-primary'}`}
                    >
                      <Camera size={18} />
                      <span className="truncate max-w-[150px]">{imageFile ? imageFile.name : 'Attach Image'}</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold mb-2 text-primary">Prepared Time</label>
                    <div className="relative">
                      <input
                        type="time"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                        value={formData.preparedTime}
                        onChange={(e) => setFormData({ ...formData, preparedTime: e.target.value })}
                      />
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold mb-2 text-danger">Spoil Time (Expiry)</label>
                    <div className="relative">
                      <input
                        type="time"
                        required
                        className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-danger outline-none transition-all pl-10"
                        value={formData.spoilTime}
                        onChange={(e) => setFormData({ ...formData, spoilTime: e.target.value })}
                      />
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-danger" size={18} />
                    </div>
                  </div>
                </div>

                <div className="glass-card p-4 bg-primary/5 border-primary/20">
                  <label className="block text-sm font-bold mb-3">Strict Pickup Window</label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <span className="text-xs text-text-gray mb-1 block">From Time</span>
                      <div className="relative">
                        <input
                          type="time"
                          required
                          className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                          value={formData.pickupWindowStart}
                          onChange={(e) => setFormData({ ...formData, pickupWindowStart: e.target.value })}
                        />
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                      </div>
                    </div>
                    <div>
                      <span className="text-xs text-text-gray mb-1 block">To Time</span>
                      <div className="relative">
                        <input
                          type="time"
                          required
                          className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-10"
                          value={formData.pickupWindowEnd}
                          onChange={(e) => setFormData({ ...formData, pickupWindowEnd: e.target.value })}
                        />
                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-light" size={18} />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold mb-2">Description</label>
                  <textarea
                    rows="3"
                    placeholder="Describe the items (e.g., Rice, Dal, 10-15 people portion)"
                    className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <button type="submit" disabled={loading} className="btn btn-primary w-full py-4 text-lg disabled:opacity-50">
                  {loading ? 'Processing...' : 'Confirm Donation & Notify NGOs'}
                </button>
              </form>
            </motion.div>
          </div>
        </div>
      </div>


    </div>
  );
};

export default Donate;
