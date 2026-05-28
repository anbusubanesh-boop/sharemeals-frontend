import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NotificationPrompt = () => {
  const { currentUser, registerPushNotifications } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Show only if:
    // 1. A user is logged in
    // 2. Browser supports notifications
    // 3. Notification permission is default (neither granted nor denied)
    // 4. Not already dismissed in the current session
    if (
      currentUser &&
      'Notification' in window &&
      Notification.permission === 'default' &&
      !sessionStorage.getItem('notification_prompt_dismissed')
    ) {
      // Small delay of 1.5 seconds for a premium feel, letting the page load first
      const timer = setTimeout(() => {
        setIsVisible(true);
      }, 1500);
      return () => clearTimeout(timer);
    } else {
      setIsVisible(false);
    }
  }, [currentUser]);

  const handleEnable = async () => {
    setIsVisible(false);
    if (currentUser) {
      await registerPushNotifications(currentUser._id);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    sessionStorage.setItem('notification_prompt_dismissed', 'true');
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="notification-prompt-card"
        >
          <button 
            className="notification-prompt-close" 
            onClick={handleDismiss}
            aria-label="Close prompt"
          >
            <X size={16} />
          </button>
          
          <div className="notification-prompt-header">
            <div className="notification-bell-container">
              <Bell size={24} className="bell-icon" />
            </div>
            <div className="notification-prompt-content">
              <h3 className="notification-prompt-title">Enable Real-Time Alerts</h3>
              <p className="notification-prompt-desc">
                Get instant notifications on your browser when a new surplus food donation is available nearby or your donation status updates.
              </p>
            </div>
          </div>

          <div className="notification-prompt-actions">
            <button 
              className="btn-notif-later" 
              onClick={handleDismiss}
            >
              Maybe Later
            </button>
            <button 
              className="btn-notif-enable" 
              onClick={handleEnable}
            >
              Enable Notifications
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default NotificationPrompt;
