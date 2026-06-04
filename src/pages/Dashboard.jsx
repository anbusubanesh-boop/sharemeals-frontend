import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, PieChart, TrendingUp, History, Users, RefreshCw, AlertCircle, ShoppingBag, Heart, ChevronRight, Package, Truck, CheckCircle2, MapPin, Clock, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [requests, setRequests] = useState([]);
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmReceivedId, setConfirmReceivedId] = useState(null);
  const [receivedMessage, setReceivedMessage] = useState('I have received the food. Thank you!');
  const { currentUser } = useAuth();
  const role = currentUser?.role || 'donor';

  const fetchRequests = async () => {
    if (!currentUser?._id) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/requests/${currentUser._id}`);
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      console.error('Fetch requests error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDonations = async () => {
    if (!currentUser?._id) return;
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/donations/donor/${currentUser._id}`);
      const data = await res.json();
      setDonations(data);
    } catch (err) {
      console.error('Fetch donations error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchDonations();
  }, [currentUser]);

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
        fetchRequests();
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
        fetchDonations();
      } else {
        toast.error('Failed to delete donation.');
      }
    } catch (err) {
      console.error('Delete donation error:', err);
      toast.error('Error connecting to server.');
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
        fetchRequests();
      } else {
        const data = await res.json();
        toast.error(data.message || 'Failed to cancel request.');
      }
    } catch (err) {
      console.error('Cancel request error:', err);
      toast.error('Error connecting to server.');
    }
  };

  const statsCards = [
    { title: 'Total Donations', value: donations.length, icon: <Heart />, color: '#2ecc71', trend: `Active: ${donations.filter(d => d.status !== 'completed').length}` },
    { title: 'Requests Made', value: requests.length, icon: <ShoppingBag />, color: '#3498db', trend: `Active: ${requests.filter(r => r.status !== 'completed').length}` },
    { title: 'Impact Points', value: (donations.length * 100 + requests.length * 50).toLocaleString(), icon: <TrendingUp />, color: '#9b59b6', trend: (donations.length + requests.length) >= 5 ? 'Silver Tier' : 'Bronze Tier' },
    { title: 'Community Role', value: role === 'ngo' ? 'NGO Partner' : 'Donor', icon: <Users />, color: '#f1c40f', trend: 'Verified' },
  ];

  return (
    <div className="dashboard-page pt-32 pb-20">
      <div className="container">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <div className="md:w-64 flex flex-col gap-2">
            <h2 className="text-sm font-bold text-text-light uppercase tracking-widest pl-4 mb-4">Dashboard</h2>
            <button 
              onClick={() => setActiveTab('overview')}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all ${activeTab === 'overview' ? 'bg-primary text-white shadow-lg' : 'text-text-gray hover:bg-white hover:shadow-md'}`}
            >
              <LayoutDashboard size={20} /> <span className="font-bold">Overview</span>
            </button>
            <button 
              onClick={() => setActiveTab('donations')}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all ${activeTab === 'donations' ? 'bg-primary text-white shadow-lg' : 'text-text-gray hover:bg-white hover:shadow-md'}`}
            >
              <Heart size={20} /> <span className="font-bold">My Donations</span>
            </button>
            <button 
              onClick={() => setActiveTab('requests')}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all ${activeTab === 'requests' ? 'bg-primary text-white shadow-lg' : 'text-text-gray hover:bg-white hover:shadow-md'}`}
            >
              <ShoppingBag size={20} /> <span className="font-bold">My Requests</span>
            </button>
            <button 
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-3 px-6 py-4 rounded-2xl transition-all ${activeTab === 'history' ? 'bg-primary text-white shadow-lg' : 'text-text-gray hover:bg-white hover:shadow-md'}`}
            >
              <History size={20} /> <span className="font-bold">History</span>
            </button>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <header className="mb-10">
              <h1 className="text-3xl font-black mb-1">Hello, {currentUser?.firstName}!</h1>
              <p className="text-text-gray font-semibold">Your social impact dashboard</p>
            </header>

            {activeTab === 'overview' && (
              <div className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {statsCards.map((stat, idx) => (
                    <div key={idx} className="glass-card p-6 border-none shadow-sm">
                      <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>{stat.icon}</div>
                        <span className="text-[10px] font-black uppercase text-green-500">{stat.trend}</span>
                      </div>
                      <h3 className="text-xs font-bold text-text-gray mb-1">{stat.title}</h3>
                      <p className="text-2xl font-black">{stat.value}</p>
                    </div>
                  ))}
                </div>

                <div className="glass-card border-none p-8 bg-white/50">
                  <h3 className="text-xl font-bold mb-6">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <button className="p-4 rounded-2xl border-2 border-primary/20 text-primary font-bold hover:bg-primary/5 transition-all text-center">New Donation</button>
                    <button className="p-4 rounded-2xl border-2 border-secondary/20 text-secondary font-bold hover:bg-secondary/5 transition-all text-center">Active Tasks</button>
                    <button className="p-4 rounded-2xl border-2 border-accent/20 text-accent font-bold hover:bg-accent/5 transition-all text-center">View Map</button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'requests' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black">Food I Requested</h2>
                  <button onClick={fetchRequests} className="p-2 text-primary hover:bg-primary/10 rounded-full transition-all">
                    <RefreshCw size={20} />
                  </button>
                </div>

                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={40} /></div>
                ) : requests.filter(req => req.status !== 'completed').length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-border-color">
                    <ShoppingBag size={48} className="mx-auto text-text-light mb-4" />
                    <p className="text-text-gray font-bold">You haven't requested any food items yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {requests.filter(req => req.status !== 'completed').map(req => (
                      <motion.div 
                        key={req._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-6 border-none bg-white flex flex-col md:flex-row justify-between items-center gap-6"
                      >
                        <div className="flex items-center gap-6 w-full">
                          <div className={`p-4 rounded-2xl ${req.status === 'delivered' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'}`}>
                            {req.status === 'delivered' ? <CheckCircle2 size={32} /> : <Truck size={32} />}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-lg">{req.description || 'Food Item'}</h4>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded uppercase ${req.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                {req.status.replace('_', ' ')}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-xs text-text-gray font-semibold">
                              <div className="flex items-center gap-1"><MapPin size={14} /> {req.location}</div>
                              <div className="flex items-center gap-1"><Package size={14} /> {req.quantity}</div>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
                          <button 
                            onClick={() => navigate(`/donations/${req._id}`)}
                            className="flex-1 md:w-32 py-3 border-2 border-border-color text-text-gray hover:border-primary rounded-xl font-bold transition-all text-xs cursor-pointer"
                          >
                            View Details
                          </button>
                          {(req.status === 'delivered' || req.status === 'picked_up') ? (
                            <button 
                              onClick={() => setConfirmReceivedId(req._id)}
                              className="flex-1 md:w-40 py-3 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:opacity-90 transition-all flex items-center justify-center gap-2"
                            >
                              <CheckCircle2 size={18} /> Mark as Received
                            </button>
                          ) : (
                            <>
                              <button disabled className="flex-1 md:w-40 py-3 bg-gray-100 text-text-light rounded-xl font-bold cursor-not-allowed">
                                Waiting for Delivery
                              </button>
                              <button 
                                onClick={() => handleCancelRequest(req._id)}
                                className="flex-1 md:w-40 py-3 bg-red-100 hover:bg-red-200 text-red-600 rounded-xl font-bold transition-all flex items-center justify-center gap-2"
                              >
                                <Trash2 size={18} /> Cancel Request
                              </button>
                            </>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'donations' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-black">Food I Donated</h2>
                  <button onClick={fetchDonations} className="p-2 text-primary hover:bg-primary/10 rounded-full transition-all">
                    <RefreshCw size={20} />
                  </button>
                </div>

                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={40} /></div>
                ) : donations.length === 0 ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-border-color">
                    <Heart size={48} className="mx-auto text-text-light mb-4" />
                    <p className="text-text-gray font-bold">You haven't made any donations yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {donations.map(don => (
                      <motion.div 
                        key={don._id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="glass-card p-6 border-none bg-white flex flex-col gap-4"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-bold text-lg">{don.description || 'Food Item'}</h4>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded uppercase bg-blue-100 text-blue-700">
                              {don.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="text-xs text-text-gray font-semibold"><Package size={14} className="inline mr-1"/>{don.quantity}</div>
                        </div>

                        {don.messages && don.messages.length > 0 && (
                          <div className="mt-2 p-4 bg-gray-50 rounded-xl space-y-3 border border-border-color">
                            <h5 className="text-xs font-black text-text-light uppercase tracking-wider mb-2">Updates & Messages</h5>
                            {don.messages.map((msg, i) => (
                              <div key={i} className="flex gap-3 items-start">
                                <div className={`p-2 rounded-lg text-white text-xs ${msg.senderRole === 'volunteer' ? 'bg-secondary' : 'bg-primary'}`}>
                                  {msg.senderRole === 'volunteer' ? <Truck size={14}/> : <Users size={14}/>}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <p className="text-xs font-bold text-text-dark capitalize">{msg.senderRole}</p>
                                    <span className="text-[10px] text-text-light font-medium">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                  </div>
                                  <p className="text-sm font-semibold text-text-gray mt-0.5">{msg.text}</p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex justify-between items-center pt-4 border-t border-border-color">
                          <span className="text-xs font-bold text-text-gray">
                            Status: <span className="capitalize text-primary">{don.status.replace(/_/g, ' ')}</span>
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => navigate(`/donations/${don._id}`)}
                              className="px-4 py-2 border-2 border-border-color text-text-gray hover:border-primary rounded-xl font-bold transition-all text-xs cursor-pointer"
                            >
                              View Details
                            </button>
                            <button
                              onClick={() => handleDeleteDonation(don._id)}
                              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-bold transition-all flex items-center gap-1.5 text-xs"
                            >
                              <Trash2 size={14} /> Delete Donation
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-black mb-6 font-primary">Activity History</h2>
                
                {loading ? (
                  <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" size={40} /></div>
                ) : (requests.filter(r => r.status === 'completed').length === 0 && donations.filter(d => d.status === 'completed').length === 0) ? (
                  <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-border-color">
                    <History size={48} className="mx-auto text-text-light mb-4" />
                    <p className="text-text-gray font-bold">Past activity will appear here once you complete a cycle.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-6">
                    {/* Completed Requests */}
                    {requests.filter(r => r.status === 'completed').map(req => (
                      <motion.div 
                        key={req._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 border-none bg-white flex flex-col md:flex-row justify-between items-center gap-6 opacity-85"
                      >
                        <div className="flex items-center gap-6 w-full">
                          <div className="p-4 rounded-2xl bg-green-50 text-green-600">
                            <CheckCircle2 size={32} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-lg">{req.description || 'Food Item'}</h4>
                              <span className="text-[10px] font-black px-2 py-0.5 rounded uppercase bg-green-100 text-green-700">
                                Completed Request
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-xs text-text-gray font-semibold">
                              <div className="flex items-center gap-1"><MapPin size={14} /> {req.location}</div>
                              <div className="flex items-center gap-1"><Package size={14} /> {req.quantity}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 text-right">
                          <button
                            onClick={() => navigate(`/donations/${req._id}`)}
                            className="px-3 py-1.5 border-2 border-border-color text-text-gray hover:border-primary rounded-xl font-bold text-xs transition-all cursor-pointer"
                          >
                            View Details
                          </button>
                          <span className="text-xs font-bold text-text-light">
                            Received on {new Date(req.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </motion.div>
                    ))}

                    {/* Completed Donations */}
                    {donations.filter(d => d.status === 'completed').map(don => (
                      <motion.div 
                        key={don._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card p-6 border-none bg-white flex flex-col md:flex-row justify-between items-center gap-6 opacity-85"
                      >
                        <div className="flex items-center gap-6 w-full">
                          <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                            <Heart size={32} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-bold text-lg">{don.description || 'Food Item'}</h4>
                              <span className="text-[10px] font-black px-2 py-0.5 rounded uppercase bg-primary/10 text-primary">
                                Completed Donation
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-4 text-xs text-text-gray font-semibold">
                              <div className="flex items-center gap-1"><MapPin size={14} /> {don.location}</div>
                              <div className="flex items-center gap-1"><Package size={14} /> {don.quantity}</div>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-2 text-right">
                          <button
                            onClick={() => navigate(`/donations/${don._id}`)}
                            className="px-3 py-1.5 border-2 border-border-color text-text-gray hover:border-primary rounded-xl font-bold text-xs transition-all cursor-pointer"
                          >
                            View Details
                          </button>
                          <span className="text-xs font-bold text-text-light">
                            Donated on {new Date(don.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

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
                className="w-full px-4 py-3 rounded-xl bg-bg-light border outline-none focus:border-primary mb-6 min-h-[100px]"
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

// Simple loader fallback if not imported
const Loader2 = ({ className, size }) => <RefreshCw className={`${className} animate-spin`} size={size} />;

export default Dashboard;
