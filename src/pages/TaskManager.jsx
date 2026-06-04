import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package, MapPin, CheckCircle2, ChevronRight, Loader2, Navigation, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

const TaskManager = () => {
  const { currentUser, socket } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeliveryId, setConfirmDeliveryId] = useState(null);
  const [deliveryMessage, setDeliveryMessage] = useState('I have delivered the food.');

  // Live Location Tracking
  useEffect(() => {
    let watchId;
    const activeTask = tasks.find(t => t.status === 'picked_up');
    
    if (activeTask && socket && navigator.geolocation) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          socket.emit('locationUpdate', {
            donationId: activeTask._id,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude
          });
        },
        (err) => console.warn('Location tracking error:', err),
        { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
      );
    }
    
    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
    };
  }, [tasks, socket]);

  useEffect(() => {
    fetchTasks();
  }, [currentUser]);

  const fetchTasks = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`${API_URL}/api/tasks/${currentUser._id}`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status, customMessage = '') => {
    try {
      const endpoint = status === 'picked_up' ? 'pickedup' : 'delivered';
      const bodyData = customMessage ? { message: customMessage } : {};
      
      const res = await fetch(`${API_URL}/api/donations/${id}/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(bodyData)
      });
      if (res.ok) {
        toast.success(status === 'picked_up' ? '📦 Food picked up! Head to the recipient.' : '✅ Donation successfully delivered!');
        fetchTasks();
        setConfirmDeliveryId(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="task-manager pt-32 pb-20">
      <div className="container max-w-4xl">
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-extrabold mb-4">My <span className="text-primary">Delivery Tasks</span></h1>
            <p className="text-text-gray font-semibold text-lg">Manage your active pickups and deliveries</p>
          </div>
          <div className="bg-primary/10 px-4 py-2 rounded-xl text-primary font-bold text-sm">
            Active: {tasks.length}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" size={48} /></div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-border-color">
            <Package size={48} className="mx-auto text-text-light mb-4" />
            <h3 className="text-xl font-bold mb-2">No active tasks</h3>
            <p className="text-text-gray mb-8">Go to the explore page to find available food to deliver.</p>
            <a href="/request" className="btn btn-primary px-8">Find Food</a>
          </div>
        ) : (
          <div className="grid gap-6">
            {tasks.map(task => (
              <motion.div 
                key={task._id} 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card p-6 border-none shadow-sm flex flex-col md:flex-row md:items-center gap-6"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary flex-shrink-0">
                  <Package size={32} />
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${task.status === 'assigned' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className="text-text-light text-xs font-bold">• ID: {task._id.slice(-6)}</span>
                  </div>
                  <h3 className="text-lg font-bold mb-2">{task.description || 'Donation Item'}</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                    <div className="flex items-center gap-2 text-sm text-text-gray font-medium">
                      <MapPin size={14} className="text-primary" />
                      <span className="font-bold">Pickup:</span> {task.location}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-text-gray font-medium">
                      <Navigation size={14} className="text-secondary" />
                      <span className="font-bold">Deliver:</span> {task.deliveryLocation || 'Recipient Address'}
                    </div>
                  </div>
                </div>

                <div className="flex md:flex-col gap-2 min-w-[150px]">
                  {task.status === 'assigned' ? (
                    <button 
                      onClick={() => updateStatus(task._id, 'picked_up')}
                      className="btn btn-primary py-3 rounded-xl text-sm font-bold w-full"
                    >
                      Confirm Pickup
                    </button>
                  ) : (
                    <button 
                      onClick={() => setConfirmDeliveryId(task._id)}
                      className="btn bg-secondary text-white py-3 rounded-xl text-sm font-bold w-full flex items-center justify-center gap-2"
                    >
                      <CheckCircle2 size={16} /> Mark Delivered
                    </button>
                  )}
                  <button 
                    onClick={() => navigate(`/donations/${task._id}`)}
                    className="flex-1 md:w-full py-3 rounded-xl border-2 border-border-color text-text-gray font-bold text-sm hover:border-primary transition-all"
                  >
                    View Details
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Delivery Confirmation Modal */}
      {confirmDeliveryId && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-text-dark/60 backdrop-blur-sm" onClick={() => setConfirmDeliveryId(null)} />
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card bg-white w-full max-w-md p-8 relative z-10 shadow-2xl">
            <h2 className="text-2xl font-black mb-4 flex items-center gap-3">
              <CheckCircle2 className="text-secondary" /> Confirm Delivery
            </h2>
            <p className="text-text-gray font-semibold mb-4">Send a message to the donor indicating the food was delivered.</p>
            <textarea
              className="w-full px-4 py-3 rounded-xl bg-bg-light border outline-none focus:border-secondary mb-6 min-h-[100px]"
              value={deliveryMessage}
              onChange={(e) => setDeliveryMessage(e.target.value)}
              placeholder="e.g., I have delivered the food."
            />
            <div className="flex gap-4">
              <button onClick={() => setConfirmDeliveryId(null)} className="flex-1 py-4 border-2 border-border-color rounded-xl font-bold text-text-gray">Cancel</button>
              <button onClick={() => updateStatus(confirmDeliveryId, 'delivered', deliveryMessage)} className="flex-[2] py-4 bg-secondary text-white rounded-xl font-bold">Send & Confirm</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default TaskManager;
