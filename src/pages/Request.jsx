import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Calendar, Clock, Filter, ChevronRight, Package, Users, Eye, Loader2, Trash2, X, Phone, Navigation, Heart, CheckCircle2, Truck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import LocationPicker from '../components/LocationPicker';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

const Request = () => {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('all');
  const [availableDonations, setAvailableDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userPos, setUserPos] = useState(null);
  const [showNearMe, setShowNearMe] = useState(false);
  
  // Request Modal State
  const [requestingDonation, setRequestingDonation] = useState(null);
  const [isSelfPickup, setIsSelfPickup] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeliveredHistory, setShowDeliveredHistory] = useState(false);
  const [showAvailableHistory, setShowAvailableHistory] = useState(false);
  const [confirmReceivedId, setConfirmReceivedId] = useState(null);
  const [receivedMessage, setReceivedMessage] = useState('I have received the food. Thank you!');
  const [requestForm, setRequestForm] = useState({
    deliveryLocation: '',
    contactNumber: '',
    latitude: null,
    longitude: null
  });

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

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        (err) => console.warn('Geolocation failed', err)
      );
    }
  }, []);

  const fetchDonations = async () => {
    try {
      const res = await fetch(`${API_URL}/api/donations`);
      if (!res.ok) throw new Error('Failed to fetch data');
      const data = await res.json();
      setAvailableDonations(data);
    } catch (err) {
      console.error('Fetch error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, []);

  const reverseGeocode = async (lat, lng) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`);
      const data = await response.json();
      if (data.display_name) {
        setRequestForm(prev => ({ ...prev, deliveryLocation: data.display_name }));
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
        setRequestForm(prev => ({ ...prev, latitude: lat, longitude: lng }));
      }
    } catch (err) {
      console.warn('Forward geocoding failed', err);
    }
  };

  const handleLocationSelect = (lat, lng) => {
    setRequestForm(prev => ({ ...prev, latitude: lat, longitude: lng }));
    reverseGeocode(lat, lng);
  };

  useEffect(() => {
    if (!requestForm.deliveryLocation || requestForm.deliveryLocation.trim().length < 3) return;
    const delayDebounceFn = setTimeout(() => {
      forwardGeocode(requestForm.deliveryLocation);
    }, 1000);
    return () => clearTimeout(delayDebounceFn);
  }, [requestForm.deliveryLocation]);

  const handleRequestSubmit = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!requestForm.deliveryLocation || !requestForm.contactNumber) {
      toast.error("Please fill in all details");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/api/donations/${requestingDonation._id}/pickup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: currentUser?._id, 
          deliveryLocation: requestForm.deliveryLocation, 
          contactNumber: requestForm.contactNumber,
          needsVolunteer: !isSelfPickup,
          deliveryLatitude: requestForm.latitude,
          deliveryLongitude: requestForm.longitude
        })
      });
      
      const resData = await res.json();
      if (res.ok) {
        toast.success(isSelfPickup ? 'Collection confirmed!' : 'Volunteer request submitted!');
        await fetchDonations();
        setRequestingDonation(null);
        if (isSelfPickup) navigate('/tasks');
      } else {
        toast.error(resData.message || 'Failed to process request');
      }
    } catch (err) {
      console.error('Submit error:', err);
      toast.error('Error connecting to server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAcceptDelivery = async (donationId) => {
    try {
      const res = await fetch(`${API_URL}/api/donations/${donationId}/accept-delivery`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser?._id })
      });
      
      const resData = await res.json();
      if (res.ok) {
        toast.success('Task accepted successfully!');
        await fetchDonations();
        navigate('/tasks');
      } else {
        toast.error(resData.message || 'Failed to accept delivery');
      }
    } catch (err) {
      console.error('Accept error:', err);
      toast.error('Error connecting to server');
    }
  };

  const handleCancelRequest = async (id) => {
    if (!window.confirm('Are you sure you want to cancel your request for this food?')) return;
    try {
      const res = await fetch(`${API_URL}/api/donations/${id}/cancel-request`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      if (res.ok) {
        toast.success('Request cancelled successfully!');
        await fetchDonations();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to cancel request.');
      }
    } catch (err) {
      console.error('Cancel request error:', err);
      toast.error('Error connecting to server.');
    }
  };

  const handleReceived = async (id, customMessage = '') => {
    try {
      const bodyData = customMessage ? { message: customMessage } : {};
      const res = await fetch(`${API_URL}/api/donations/${id}/received`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });
      if (res.ok) {
        toast.success('🙏 Thank you for confirming receipt! We hope the food was helpful.');
        await fetchDonations();
        setConfirmReceivedId(null);
      }
    } catch (err) {
      toast.error('Failed to update status. Please try again.');
    }
  };

  const handleDeleteDonation = async (id) => {
    if (!window.confirm('Are you sure you want to delete this donation?')) return;
    try {
      const res = await fetch(`${API_URL}/api/donations/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        toast.success('Donation deleted successfully!');
        await fetchDonations();
      } else {
        toast.error('Failed to delete donation.');
      }
    } catch (err) {
      console.error('Delete donation error:', err);
      toast.error('Error connecting to server.');
    }
  };

  const deliveryRequests = availableDonations.filter(d => (d.status || '').toLowerCase() === 'needs_volunteer');
  
  const myActiveItems = availableDonations.filter(d => {
    const status = (d.status || '').toLowerCase();
    // Exclude truly available items — only show ones the user is involved in
    if (status === 'available') return false;
    const recipientId = d.recipient && typeof d.recipient === 'object' ? d.recipient._id : d.recipient;
    const courierId = d.courier && typeof d.courier === 'object' ? d.courier._id : d.courier;
    const isMine = recipientId === currentUser?._id || courierId === currentUser?._id;
    return isMine;
  });

  const regularDonations = availableDonations.filter(d => {
    const status = (d.status || '').toLowerCase();
    const isUrgentForVolunteer = status === 'needs_volunteer' && (currentUser?.role === 'volunteer' || currentUser?.role === 'ngo');
    if (isUrgentForVolunteer) return false;

    const isMine = d.recipient === currentUser?._id || d.courier?._id === currentUser?._id;
    if (isMine && status !== 'available' && status !== 'completed') return false;

    const matchesFilter = filter === 'all' || d.foodType === filter;
    if (showNearMe && userPos && d.latitude && d.longitude) {
      const dist = getDistance(userPos.lat, userPos.lng, d.latitude, d.longitude);
      if (dist > 5) return false;
    }
    return matchesFilter;
  }).sort((a, b) => {
    const isAAvailable = (a.status || 'available').toLowerCase() === 'available';
    const isBAvailable = (b.status || 'available').toLowerCase() === 'available';
    
    // Sort available items to the top
    if (isAAvailable && !isBAvailable) return -1;
    if (!isAAvailable && isBAvailable) return 1;
    return 0; // Maintain recent order for same status
  });

  return (
    <div className="request-page pt-32 pb-20">
      <div className="container">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 mb-12">
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Request <span className="text-primary">Food</span></h1>
            <p className="text-text-gray text-lg max-w-lg">Find surplus food or help deliver requests to those in need.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={48} /></div>
        ) : (
          <div className="space-y-16">
            
            {/* 1. URGENT DELIVERY REQUESTS SECTION */}
            {deliveryRequests.length > 0 && (currentUser?.role === 'volunteer' || currentUser?.role === 'ngo') && (
              <section className="bg-yellow-50 p-8 rounded-3xl border-2 border-dashed border-yellow-200">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-3 bg-yellow-100 text-yellow-700 rounded-2xl">
                    <Truck size={28} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-black text-yellow-900">Volunteer Tasks Needed</h2>
                    <p className="text-yellow-700 font-bold text-sm">These items have been requested and need a delivery partner</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {deliveryRequests.map(item => (
                    <motion.div key={item._id} className="glass-card bg-white border-none p-6 shadow-md">
                      <div className="flex justify-between items-start mb-4">
                        <span className="badge badge-veg">{item.foodType}</span>
                        <span className="text-[10px] font-black uppercase text-yellow-700 bg-yellow-100 px-2 py-1 rounded">Needs Delivery</span>
                      </div>
                      <h3 className="text-lg font-bold mb-4">{item.description || 'Food Item'}</h3>
                      <div className="space-y-3 mb-6 text-sm text-text-gray font-semibold">
                        <div className="flex items-center gap-2"><MapPin size={14} className="text-primary" /> <b>Pickup:</b> {item.location}</div>
                        <div className="flex items-center gap-2 text-primary"><Navigation size={14} /> <b>Deliver to:</b> {item.deliveryLocation}</div>
                      </div>
                      <button 
                        onClick={() => handleAcceptDelivery(item._id)}
                        className="w-full py-4 bg-secondary text-white rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg"
                      >
                        <CheckCircle2 size={18} /> Accept Delivery Task
                      </button>
                    </motion.div>
                  ))}
                </div>
              </section>
            )}

            {/* MY ACTIVE REQUESTS & PICKUPS (Modal-like Cards) */}
            {myActiveItems.length > 0 && (
              <section className="my-active-requests bg-gradient-to-r from-primary/5 to-secondary/5 p-8 rounded-3xl border-2 border-primary/20 shadow-lg">
                <div className="flex items-center justify-between gap-3 mb-8">
                  <div className="flex items-center gap-3">
                    <div className="p-3 bg-primary text-white rounded-2xl shadow-md">
                      <Package size={28} />
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-text-dark">My Active Pickups & Requests</h2>
                      <p className="text-primary font-bold text-sm">Live status of food you are collecting or requested a volunteer for</p>
                    </div>
                  </div>
                  {myActiveItems.some(i => (i.status||'').toLowerCase() === 'completed') && (
                    <button
                      onClick={() => setShowDeliveredHistory(prev => !prev)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black border-2 transition-all ${
                        showDeliveredHistory
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-primary border-primary hover:bg-primary/5'
                      }`}
                    >
                      <Eye size={14} />
                      {showDeliveredHistory ? 'Hide History' : 'Show History'}
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {myActiveItems
                    .filter(item => {
                      const s = (item.status || '').toLowerCase();
                      if (showDeliveredHistory) return true;
                      return s !== 'completed';
                    })
                    .map(item => {
                    const isDone = (item.status || '').toLowerCase() === 'completed';
                    return (
                    <motion.div
                      key={item._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`glass-card bg-white p-8 border-2 shadow-2xl relative overflow-hidden rounded-3xl flex flex-col justify-between transition-all ${
                        isDone ? 'border-gray-200 opacity-75 grayscale-[20%]' : 'border-primary/20'
                      }`}
                    >
                      <div className={`absolute top-0 right-0 px-6 py-2 rounded-bl-3xl font-black text-xs uppercase tracking-widest shadow-md text-white ${
                        isDone ? 'bg-gray-400' : item.status === 'delivered' ? 'bg-green-500' : 'bg-primary'
                      }`}>
                        {item.status.replace(/_/g, ' ')}
                      </div>
                      
                      <div>
                        <div className="flex items-center gap-4 mb-6">
                          <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-2xl border border-primary/20 shrink-0">
                            {item.foodType === 'veg' ? '🥗' : '🍗'}
                          </div>
                          <div>
                            <h3 className="text-xl font-black mb-1">{item.description || 'Donated Food'}</h3>
                            <p className="text-sm font-bold text-text-gray">Quantity: {item.quantity}</p>
                          </div>
                        </div>
                        <div className="space-y-4 mb-8 bg-bg-light p-6 rounded-2xl border border-border-color text-text-dark">
                          <div className="flex items-start gap-3 text-sm font-semibold">
                            <MapPin size={18} className="text-primary mt-0.5 shrink-0" />
                            <div>
                              <span className="text-xs font-bold text-text-light block uppercase">Pickup Location</span>
                              {item.location} ({item.pickupWindowStart && item.pickupWindowEnd ? `${item.pickupWindowStart} - ${item.pickupWindowEnd}` : item.pickupTime || 'Anytime'})
                            </div>
                          </div>
                          {item.spoilTime && (
                            <div className="flex items-start gap-3 text-sm font-semibold pt-3 border-t border-border-color">
                              <AlertCircle size={18} className="text-danger mt-0.5 shrink-0" />
                              <div className="text-danger">
                                <span className="text-xs font-bold block uppercase">Expires At</span>
                                {item.spoilTime}
                              </div>
                            </div>
                          )}
                          {item.deliveryLocation && (
                            <div className="flex items-start gap-3 text-sm font-semibold pt-3 border-t border-border-color">
                              <Navigation size={18} className="text-secondary mt-0.5 shrink-0" />
                              <div>
                                <span className="text-xs font-bold text-text-light block uppercase">Delivery Destination</span>
                                {item.deliveryLocation}
                              </div>
                            </div>
                          )}
                          {item.contactNumber && (
                            <div className="flex items-start gap-3 text-sm font-semibold pt-3 border-t border-border-color">
                              <Phone size={18} className="text-primary mt-0.5 shrink-0" />
                              <div>
                                <span className="text-xs font-bold text-text-light block uppercase">Contact Number</span>
                                {item.contactNumber}
                              </div>
                            </div>
                          )}
                          {item.donor && typeof item.donor === 'object' && (
                            <div className="flex items-start gap-3 text-sm font-semibold pt-3 border-t border-border-color">
                              <Phone size={18} className="text-primary mt-0.5 shrink-0" />
                              <div>
                                <span className="text-xs font-bold text-text-light block uppercase">Donor Contact</span>
                                {item.donor.firstName} {item.donor.lastName} (<a href={`tel:${item.donor.phoneNumber}`} className="text-primary hover:underline">{item.donor.phoneNumber || 'No phone number'}</a>)
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center pt-4 border-t border-border-color text-xs font-bold text-text-gray">
                        <span>Courier: {item.courier ? `${item.courier.firstName} ${item.courier.lastName}` : 'Waiting for Volunteer'}</span>
                        <div className="flex gap-2 w-full sm:w-auto mt-2 sm:mt-0">
                          <button 
                            onClick={() => navigate(`/donations/${item._id}`)}
                            className="flex items-center gap-1.5 px-3 py-2 border-2 border-border-color text-text-gray rounded-xl font-black text-xs hover:border-primary transition-all active:scale-95 cursor-pointer"
                          >
                            View Details
                          </button>
                          {item.status !== 'completed' && item.status !== 'delivered' && (
                            <button
                              onClick={() => handleCancelRequest(item._id)}
                              className="flex items-center gap-1.5 px-3 py-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl font-black text-xs transition-all active:scale-95 cursor-pointer"
                            >
                              <Trash2 size={14} /> Cancel Request
                            </button>
                          )}
                          {item.status === 'completed' ? (
                            <span className="text-green-600 flex items-center gap-1 font-black"><CheckCircle2 size={14} /> Completed</span>
                          ) : (
                            <>
                              {(item.status === 'delivered' || item.status === 'picked_up') && 
                               ((item.recipient && typeof item.recipient === 'object' ? item.recipient._id : item.recipient) === currentUser?._id) && (
                                <button 
                                  onClick={() => setConfirmReceivedId(item._id)}
                                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white hover:bg-green-700 rounded-xl font-black text-xs shadow-lg transition-all active:scale-95 cursor-pointer"
                                >
                                  <CheckCircle2 size={14} /> Confirm Receipt
                                </button>
                              )}
                              {item.status !== 'delivered' && (
                                <button 
                                  onClick={() => navigate('/map', { state: { trackingDonation: item } })}
                                  className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl font-black text-xs shadow-lg hover:bg-primary/90 transition-all active:scale-95 cursor-pointer"
                                >
                                  <Clock size={14} className="animate-spin" /> Live Tracking Active
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )})}
                </div>
              </section>
            )}

            <section>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                <h2 className="text-2xl font-black">Available for Pickup</h2>
                <div className="flex flex-wrap items-center gap-4">
                  {regularDonations.some(i => (i.status || 'available').toLowerCase() !== 'available') && (
                    <button
                      onClick={() => setShowAvailableHistory(prev => !prev)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-black border-2 transition-all ${
                        showAvailableHistory
                          ? 'bg-primary text-white border-primary'
                          : 'bg-white text-primary border-primary hover:bg-primary/5'
                      }`}
                    >
                      <Eye size={14} />
                      {showAvailableHistory ? 'Hide Claimed' : 'Show Claimed'}
                    </button>
                  )}
                  <div className="flex gap-2 p-1 bg-white rounded-xl shadow-sm border border-border-color">
                    <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'all' ? 'bg-primary text-white' : 'text-text-gray hover:bg-bg-light'}`}>All</button>
                    <button onClick={() => setFilter('veg')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'veg' ? 'bg-primary text-white' : 'text-text-gray hover:bg-bg-light'}`}>Veg</button>
                    <button onClick={() => setFilter('non-veg')} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === 'non-veg' ? 'bg-primary text-white' : 'text-text-gray hover:bg-bg-light'}`}>Non-Veg</button>
                  </div>
                </div>
              </div>

              {regularDonations.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-border-color">
                  <AlertCircle size={48} className="mx-auto text-text-light mb-4" />
                  <p className="text-text-gray font-bold">No available items matching your filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {regularDonations
                    .filter(item => {
                      const isAvailable = (item.status || 'available').toLowerCase() === 'available';
                      if (showAvailableHistory) return true;
                      return isAvailable;
                    })
                    .map(item => {
                    const isAvailable = (item.status || 'available').toLowerCase() === 'available';
                    return (
                    <motion.div key={item._id} className={`glass-card transition-all border-none overflow-hidden flex flex-col ${!isAvailable ? 'opacity-70 grayscale-[30%]' : 'hover:shadow-xl'}`}>
                      <div className="h-48 bg-gray-100 relative">
                        {item.imageUrl && <img src={`${API_URL}${item.imageUrl}`} className={`w-full h-full object-cover ${!isAvailable ? 'blur-sm' : ''}`} />}
                        <div className={`absolute top-4 right-4 badge ${item.foodType === 'veg' ? 'badge-veg' : 'badge-nonveg'}`}>{item.foodType}</div>
                        
                        {!isAvailable && (
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center backdrop-blur-[2px]">
                            <span className="bg-white text-text-dark px-4 py-2 rounded-xl font-black shadow-lg text-sm uppercase tracking-widest">
                              {item.status.replace('_', ' ')}
                            </span>
                          </div>
                        )}
                      </div>
                      <div className="p-6 flex-1 flex flex-col">
                        <h3 className="text-lg font-bold mb-4">{item.description || 'Donated Food'}</h3>
                        <div className="space-y-3 mb-6 text-sm text-text-gray font-semibold">
                          <div className="flex items-center gap-2"><Package size={14} className="text-primary" /> {item.quantity}</div>
                          <div className="flex items-center gap-2"><MapPin size={14} className="text-primary" /> {item.location}</div>
                          <div className="flex items-center gap-2"><Clock size={14} className="text-primary" /> 
                            {item.pickupWindowStart && item.pickupWindowEnd ? `${item.pickupWindowStart} - ${item.pickupWindowEnd}` : item.pickupTime || 'Anytime'}
                          </div>
                          {item.preparedBy && (
                            <div className="flex items-center gap-2 text-xs">
                              <Users size={14} className="text-primary" /> Prep: {item.preparedBy} at {item.preparedTime}
                            </div>
                          )}
                          {item.spoilTime && (
                            <div className="flex items-center gap-2 text-xs text-danger font-black">
                              <AlertCircle size={14} className="text-danger" /> Expires at: {item.spoilTime}
                            </div>
                          )}
                          {item.donor && typeof item.donor === 'object' && (
                            <div className="flex items-center gap-2 text-xs font-bold text-text-gray">
                              <Phone size={14} className="text-primary" /> Donor: {item.donor.firstName} {item.donor.lastName} (<a href={`tel:${item.donor.phoneNumber}`} className="text-primary hover:underline">{item.donor.phoneNumber || 'No phone'}</a>)
                            </div>
                          )}
                        </div>
                        <div className="mt-auto flex flex-col gap-2 w-full">
                          <button
                            onClick={() => navigate(`/donations/${item._id}`)}
                            className="w-full py-2.5 border-2 border-border-color text-text-gray hover:border-primary rounded-xl font-bold text-xs transition-all cursor-pointer text-center flex items-center justify-center gap-1.5"
                          >
                            View Details
                          </button>
                          
                          <div className="flex gap-2">
                            {(item.donor && typeof item.donor === 'object' ? item.donor._id : item.donor) === currentUser?._id ? (
                              <button 
                                onClick={() => handleDeleteDonation(item._id)}
                                className="w-full py-3 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                              >
                                <Trash2 size={16} /> Delete Donation
                              </button>
                            ) : (
                              <>
                                <button 
                                  disabled={!isAvailable}
                                  onClick={() => { setIsSelfPickup(true); setRequestingDonation(item); setRequestForm({ deliveryLocation: 'Self Pickup', contactNumber: '', latitude: userPos?.lat || null, longitude: userPos?.lng || null }); }}
                                  className={`flex-1 py-3 border-2 rounded-xl font-bold text-sm transition-all cursor-pointer ${isAvailable ? 'border-primary text-primary hover:bg-primary/5' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                                >
                                  I'll Collect
                                </button>
                                <button 
                                  disabled={!isAvailable}
                                  onClick={() => { setIsSelfPickup(false); setRequestingDonation(item); setRequestForm({ deliveryLocation: '', contactNumber: '', latitude: userPos?.lat || null, longitude: userPos?.lng || null }); }}
                                  className={`flex-1 py-3 rounded-xl font-bold text-sm transition-all cursor-pointer ${isAvailable ? 'bg-primary text-white hover:opacity-90' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                                >
                                  Need Volunteer
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )})}
                </div>
              )}
            </section>

          </div>
        )}
      </div>

      {/* Request Modal */}
      <AnimatePresence>
        {requestingDonation && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setRequestingDonation(null)} className="absolute inset-0 bg-text-dark/60 backdrop-blur-sm" />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="glass-card bg-white w-full max-w-2xl p-8 relative z-10 shadow-2xl overflow-y-auto max-h-[90vh]">
              <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
                {isSelfPickup ? <Package className="text-primary" /> : <Heart className="text-primary" />}
                {isSelfPickup ? 'Confirm Self-Pickup' : 'Request Delivery Volunteer'}
              </h2>
              <form onSubmit={handleRequestSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold mb-2">Phone Number</label>
                  <input type="tel" required className="w-full px-4 py-3 rounded-xl bg-bg-light border outline-none focus:border-primary font-semibold" value={requestForm.contactNumber} onChange={(e) => setRequestForm({...requestForm, contactNumber: e.target.value})} placeholder="+1234567890" />
                </div>
                {!isSelfPickup && (
                  <div>
                    <label className="block text-sm font-bold mb-2">Delivery Destination</label>
                    <input type="text" required className="w-full px-4 py-3 rounded-xl bg-bg-light border outline-none focus:border-primary mb-4 font-semibold" value={requestForm.deliveryLocation} onChange={(e) => setRequestForm({...requestForm, deliveryLocation: e.target.value})} placeholder="Area, Landmark or City" />
                    <LocationPicker onLocationSelect={handleLocationSelect} initialPos={requestForm.latitude ? [requestForm.latitude, requestForm.longitude] : null} height="h-80" />
                  </div>
                )}
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setRequestingDonation(null)} className="flex-1 py-4 border-2 border-border-color rounded-xl font-bold text-text-gray">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="flex-[2] py-4 bg-primary text-white rounded-xl font-bold disabled:opacity-50">{isSubmitting ? 'Processing...' : 'Confirm'}</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      {/* Received Confirmation Modal */}
      <AnimatePresence>
        {confirmReceivedId && (
          <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-text-dark/60 backdrop-blur-sm" onClick={() => setConfirmReceivedId(null)} />
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="glass-card bg-white w-full max-w-md p-8 relative z-10 shadow-2xl">
              <h2 className="text-2xl font-black mb-4 flex items-center gap-3">
                <CheckCircle2 className="text-primary" /> Confirm Receipt
              </h2>
              <p className="text-text-gray font-semibold mb-4">Send a thank you message to the donor.</p>
              <textarea
                className="w-full px-4 py-3 rounded-xl bg-bg-light border outline-none focus:border-primary mb-6 min-h-[100px] font-semibold"
                value={receivedMessage}
                onChange={(e) => setReceivedMessage(e.target.value)}
                placeholder="e.g., I have received the food."
              />
              <div className="flex gap-4">
                <button onClick={() => setConfirmReceivedId(null)} className="flex-1 py-4 border-2 border-border-color rounded-xl font-bold text-text-gray">Cancel</button>
                <button onClick={() => handleReceived(confirmReceivedId, receivedMessage)} className="flex-[2] py-4 bg-primary text-white rounded-xl font-bold">Send & Confirm</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Request;
