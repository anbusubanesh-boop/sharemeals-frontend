import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Package, MapPin, Clock, Phone, Mail, User, CheckCircle2, Truck, Heart, Info, Calendar, AlertCircle, Navigation, RefreshCw, Users } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { API_URL } from '../config';
import toast from 'react-hot-toast';

const DonationDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDonationDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(`${API_URL}/api/donations/${id}`);
      if (!res.ok) {
        throw new Error('Donation not found or server error');
      }
      const data = await res.json();
      setDonation(data);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonationDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-primary" size={48} />
          <p className="text-text-gray font-bold">Loading donation details...</p>
        </div>
      </div>
    );
  }

  if (error || !donation) {
    return (
      <div className="pt-32 pb-20 min-h-screen flex items-center justify-center">
        <div className="glass-card p-12 max-w-md w-full text-center">
          <AlertCircle className="mx-auto text-danger mb-4" size={48} />
          <h2 className="text-2xl font-black mb-2">Error</h2>
          <p className="text-text-gray font-semibold mb-6">{error || 'Could not fetch details'}</p>
          <button onClick={() => navigate(-1)} className="btn btn-primary w-full">
            <ArrowLeft size={18} /> Go Back
          </button>
        </div>
      </div>
    );
  }

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'needs_volunteer': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'assigned': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'picked_up': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'delivered': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'completed': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status.toLowerCase()) {
      case 'available': return <Heart size={16} />;
      case 'needs_volunteer': return <Users size={16} />;
      case 'assigned': return <User size={16} />;
      case 'picked_up': return <Package size={16} />;
      case 'delivered': return <Truck size={16} />;
      case 'completed': return <CheckCircle2 size={16} />;
      default: return <Info size={16} />;
    }
  };

  const statusSteps = [
    { label: 'Available', key: 'available' },
    { label: 'Assigned', key: 'assigned' },
    { label: 'Picked Up', key: 'picked_up' },
    { label: 'Delivered', key: 'delivered' },
    { label: 'Completed', key: 'completed' }
  ];

  const currentStatusIndex = statusSteps.findIndex(
    step => step.key === donation.status || 
    (step.key === 'assigned' && donation.status === 'needs_volunteer')
  );

  return (
    <div className="donation-details-page pt-32 pb-20">
      <div className="container max-w-5xl">
        {/* Back navigation */}
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-text-gray hover:text-primary font-bold transition-all mb-8">
          <ArrowLeft size={20} /> Back to previous page
        </button>

        {/* Top Header Card */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card bg-white p-8 mb-8 border-none flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
        >
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary font-bold text-3xl">
              {donation.foodType === 'veg' ? '🥗' : '🍗'}
            </div>
            <div>
              <span className="text-xs text-text-light font-bold block uppercase tracking-widest mb-1">Donation ID: {donation._id.slice(-8)}</span>
              <h1 className="text-2xl font-black">{donation.description || 'Donated Food Item'}</h1>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <span className={`badge border flex items-center gap-1.5 px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl ${getStatusColor(donation.status)}`}>
              {getStatusIcon(donation.status)}
              {donation.status.replace('_', ' ')}
            </span>
          </div>
        </motion.div>

        {/* Progress Tracker timeline */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card bg-white p-8 mb-8 border-none"
        >
          <h3 className="text-sm font-bold text-text-light uppercase tracking-widest mb-6">Delivery Progress</h3>
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 md:gap-2">
            {statusSteps.map((step, idx) => {
              const isDone = idx <= currentStatusIndex;
              const isCurrent = idx === currentStatusIndex;
              return (
                <React.Fragment key={idx}>
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                      isCurrent ? 'bg-primary text-white ring-4 ring-primary/20' : isDone ? 'bg-primary text-white' : 'bg-gray-100 text-text-light'
                    }`}>
                      {isDone ? <CheckCircle2 size={16} /> : idx + 1}
                    </div>
                    <span className={`font-bold text-sm ${isCurrent ? 'text-primary' : isDone ? 'text-text-dark' : 'text-text-light'}`}>{step.label}</span>
                  </div>
                  {idx < statusSteps.length - 1 && (
                    <div className={`hidden md:block flex-1 h-0.5 transition-all ${
                      idx < currentStatusIndex ? 'bg-primary' : 'bg-gray-200'
                    }`} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </motion.div>

        {/* Main Details Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left Columns - Food Info */}
          <div className="md:col-span-2 space-y-8">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card bg-white p-8 border-none"
            >
              <h2 className="text-xl font-black mb-6">Food Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-start gap-3">
                  <Package className="text-primary shrink-0 mt-1" size={20} />
                  <div>
                    <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Quantity</span>
                    <p className="font-bold text-text-dark">{donation.quantity}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Info className="text-primary shrink-0 mt-1" size={20} />
                  <div>
                    <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Food Preference</span>
                    <p className="font-bold text-text-dark capitalize">{donation.foodType} Food</p>
                  </div>
                </div>

                {donation.preparedBy && (
                  <div className="flex items-start gap-3">
                    <User className="text-primary shrink-0 mt-1" size={20} />
                    <div>
                      <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Prepared By</span>
                      <p className="font-bold text-text-dark">{donation.preparedBy}</p>
                    </div>
                  </div>
                )}

                {donation.preparedTime && (
                  <div className="flex items-start gap-3">
                    <Clock className="text-primary shrink-0 mt-1" size={20} />
                    <div>
                      <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Prepared Time</span>
                      <p className="font-bold text-text-dark">{donation.preparedTime}</p>
                    </div>
                  </div>
                )}

                {donation.spoilTime && (
                  <div className="flex items-start gap-3 sm:col-span-2">
                    <AlertCircle className="text-danger shrink-0 mt-1" size={20} />
                    <div>
                      <span className="text-xs text-danger font-bold uppercase tracking-wider block">Expiry / Spoil Time</span>
                      <p className="font-extrabold text-danger">{donation.spoilTime}</p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 sm:col-span-2 pt-4 border-t border-border-color">
                  <MapPin className="text-primary shrink-0 mt-1" size={20} />
                  <div>
                    <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Pickup Address</span>
                    <p className="font-semibold text-text-dark">{donation.location}</p>
                    {donation.pickupTime && <p className="text-xs text-text-gray font-bold mt-1">Pickup Time: {donation.pickupTime}</p>}
                    {donation.pickupWindowStart && donation.pickupWindowEnd && (
                      <p className="text-xs text-text-gray font-bold mt-1">Pickup Window: {donation.pickupWindowStart} - {donation.pickupWindowEnd}</p>
                    )}
                  </div>
                </div>

                {donation.deliveryLocation && (
                  <div className="flex items-start gap-3 sm:col-span-2 pt-4 border-t border-border-color">
                    <Navigation className="text-secondary shrink-0 mt-1" size={20} />
                    <div>
                      <span className="text-xs text-text-light font-bold uppercase tracking-wider block">Delivery Destination</span>
                      <p className="font-semibold text-text-dark">{donation.deliveryLocation}</p>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Updates & Messages */}
            {donation.messages && donation.messages.length > 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="glass-card bg-white p-8 border-none"
              >
                <h3 className="text-xl font-black mb-6">Updates & Messages</h3>
                <div className="space-y-4">
                  {donation.messages.map((msg, i) => (
                    <div key={i} className="flex gap-4 items-start p-4 bg-bg-light rounded-2xl border border-border-color">
                      <div className={`p-2.5 rounded-xl text-white ${msg.senderRole === 'volunteer' ? 'bg-secondary' : 'bg-primary'}`}>
                        {msg.senderRole === 'volunteer' ? <Truck size={18} /> : <User size={18} />}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-bold text-text-dark capitalize">{msg.senderRole}</p>
                          <span className="text-[10px] text-text-light font-semibold">{new Date(msg.timestamp).toLocaleString()}</span>
                        </div>
                        <p className="text-sm font-semibold text-text-gray mt-1">"{msg.text}"</p>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Right Column - Contacts */}
          <div className="space-y-6">
            {/* Donor Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card bg-white p-6 border-none flex flex-col gap-4"
            >
              <h3 className="text-sm font-bold text-text-light uppercase tracking-widest">Donor Details</h3>
              {donation.donor ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                      <User size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-text-dark">{donation.donor.firstName} {donation.donor.lastName}</p>
                      <p className="text-xs text-text-light font-bold">Verified Donor</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border-color space-y-2 text-xs font-semibold text-text-gray">
                    {donation.donor.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-primary" />
                        <a href={`tel:${donation.donor.phoneNumber}`} className="text-primary hover:underline">{donation.donor.phoneNumber}</a>
                      </div>
                    )}
                    {donation.donor.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-primary" />
                        <a href={`mailto:${donation.donor.email}`} className="text-primary hover:underline">{donation.donor.email}</a>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-text-gray font-bold">No donor information available.</p>
              )}
            </motion.div>

            {/* Recipient / Receiver Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card bg-white p-6 border-none flex flex-col gap-4"
            >
              <h3 className="text-sm font-bold text-text-light uppercase tracking-widest">Receiver Details</h3>
              {donation.recipient ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center font-bold">
                      <User size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-text-dark">{donation.recipient.firstName} {donation.recipient.lastName}</p>
                      <p className="text-xs text-text-light font-bold">Food Recipient</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border-color space-y-2 text-xs font-semibold text-text-gray">
                    {donation.recipient.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-secondary" />
                        <a href={`tel:${donation.recipient.phoneNumber}`} className="text-secondary hover:underline">{donation.recipient.phoneNumber}</a>
                      </div>
                    )}
                    {donation.recipient.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-secondary" />
                        <a href={`mailto:${donation.recipient.email}`} className="text-secondary hover:underline">{donation.recipient.email}</a>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-text-light p-2 bg-gray-50 rounded-xl border border-dashed text-center justify-center">
                  <Info size={16} />
                  <span className="text-xs font-bold">Waiting for claim request...</span>
                </div>
              )}
            </motion.div>

            {/* Volunteer / Courier Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card bg-white p-6 border-none flex flex-col gap-4"
            >
              <h3 className="text-sm font-bold text-text-light uppercase tracking-widest">Volunteer Details</h3>
              {donation.courier ? (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-accent/10 text-yellow-700 flex items-center justify-center font-bold">
                      <Truck size={18} />
                    </div>
                    <div>
                      <p className="font-bold text-text-dark">{donation.courier.firstName} {donation.courier.lastName}</p>
                      <p className="text-xs text-text-light font-bold">Delivery Partner</p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-border-color space-y-2 text-xs font-semibold text-text-gray">
                    {donation.courier.phoneNumber && (
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-yellow-700" />
                        <a href={`tel:${donation.courier.phoneNumber}`} className="text-yellow-700 hover:underline">{donation.courier.phoneNumber}</a>
                      </div>
                    )}
                    {donation.courier.email && (
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-yellow-700" />
                        <a href={`mailto:${donation.courier.email}`} className="text-yellow-700 hover:underline">{donation.courier.email}</a>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-text-light p-2 bg-gray-50 rounded-xl border border-dashed text-center justify-center">
                  <Truck size={16} />
                  <span className="text-xs font-bold">Waiting for delivery partner...</span>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DonationDetails;
