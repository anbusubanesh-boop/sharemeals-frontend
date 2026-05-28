import React, { createContext, useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { API_URL } from '../config';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [socket, setSocket] = useState(null);

  const registerPushNotifications = async (userId) => {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      console.warn('Push messaging is not supported in this browser.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        console.log('Notification permission denied.');
        return;
      }

      await navigator.serviceWorker.register('/sw.js');
      const registration = await navigator.serviceWorker.ready;
      console.log('Service Worker registered and ready. Scope:', registration.scope);

      const vapidRes = await fetch(`${API_URL}/api/notifications/vapid-public-key`);
      const { publicKey } = await vapidRes.json();
      if (!publicKey) return;

      const padding = '='.repeat((4 - publicKey.length % 4) % 4);
      const base64 = (publicKey + padding).replace(/\-/g, '+').replace(/_/g, '/');
      const rawData = window.atob(base64);
      const outputArray = new Uint8Array(rawData.length);
      for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
      }
      const applicationServerKey = outputArray;

      let subscription = await registration.pushManager.getSubscription();
      if (subscription && subscription.options && subscription.options.applicationServerKey) {
        const existingKey = new Uint8Array(subscription.options.applicationServerKey);
        let keysMatch = existingKey.length === applicationServerKey.length;
        if (keysMatch) {
          for (let i = 0; i < applicationServerKey.length; i++) {
            if (existingKey[i] !== applicationServerKey[i]) {
              keysMatch = false;
              break;
            }
          }
        }
        if (!keysMatch) {
          console.log('VAPID public key mismatch detected. Unsubscribing old push subscription...');
          await subscription.unsubscribe();
          subscription = null;
        }
      }

      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey
        });
      }

      await fetch(`${API_URL}/api/notifications/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription, userId })
      });
      console.log('Successfully registered Web Push subscription.');
    } catch (err) {
      console.warn('Failed to configure Web Push:', err);
    }
  };

  useEffect(() => {
    const s = io(API_URL);
    setSocket(s);

    s.on('newDonation', (data) => {
      toast(`🔔 ${data.donation.description || 'New Donation'} is now available!`, {
        icon: '🍱',
        duration: 5000,
        style: { fontWeight: '700', background: '#fff', color: '#1a1a1a' }
      });

      if (Notification.permission === 'granted' && document.visibilityState !== 'visible') {
        new Notification('🍱 New Food Donation!', {
          body: `${data.donation.description || 'New food'} is available for pickup at ${data.donation.location}.`,
          icon: '/favicon.svg'
        });
      }
    });

    s.on('pickupRequested', (data) => {
      toast.success(data.message, {
        icon: '📦',
        duration: 5000,
        style: { fontWeight: '700' }
      });

      if (Notification.permission === 'granted' && document.visibilityState !== 'visible') {
        new Notification('📦 Pickup Requested!', {
          body: data.message,
          icon: '/favicon.svg'
        });
      }
    });

    s.on('notification', (data) => {
      toast.success(data.message, {
        icon: '📩',
        duration: 6000,
        style: { fontWeight: '700', maxWidth: '400px' }
      });

      if (Notification.permission === 'granted' && document.visibilityState !== 'visible') {
        new Notification('📩 ShareMeal Update', {
          body: data.message,
          icon: '/favicon.svg'
        });
      }
    });

    return () => s.disconnect();
  }, []);

  useEffect(() => {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      const user = JSON.parse(userStr);
      setCurrentUser(user);
      if (socket) socket.emit('join', user._id);
      registerPushNotifications(user._id);
    }
    setLoading(false);
  }, [socket]);

  const signup = async (userData) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Signup failed');
      }

      const { user, token } = data;
      setCurrentUser(user);
      if (socket) socket.emit('join', user._id);
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('token', token);
      
      // If notification permission is already granted, register immediately
      if ('Notification' in window && Notification.permission === 'granted') {
        registerPushNotifications(user._id);
      }

      return user;
    } catch (err) {
      console.error('Signup error:', err);
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      const { user, token } = data;
      setCurrentUser(user);
      if (socket) socket.emit('join', user._id);
      localStorage.setItem('currentUser', JSON.stringify(user));
      localStorage.setItem('token', token);

      // If notification permission is already granted, register immediately
      if ('Notification' in window && Notification.permission === 'granted') {
        registerPushNotifications(user._id);
      }

      return user;
    } catch (err) {
      console.error('Login error:', err);
      throw err;
    }
  };

  const logout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
  };

  const value = {
    currentUser,
    signup,
    login,
    logout,
    socket,
    registerPushNotifications,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
