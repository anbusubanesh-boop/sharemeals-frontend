import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Donate from './pages/Donate';
import Request from './pages/Request';
import Dashboard from './pages/Dashboard';
import LiveMap from './pages/LiveMap';
import About from './pages/About';
import TaskManager from './pages/TaskManager';
import DonationDetails from './pages/DonationDetails';
import ProtectedRoute from './components/ProtectedRoute';
import NotificationPrompt from './components/NotificationPrompt';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <Router>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            borderRadius: '14px',
            padding: '14px 18px',
            fontSize: '14px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
          },
        }}
      />
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/donate" element={<ProtectedRoute><Donate /></ProtectedRoute>} />
            <Route path="/request" element={<ProtectedRoute><Request /></ProtectedRoute>} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/tasks" element={<ProtectedRoute><TaskManager /></ProtectedRoute>} />
            <Route path="/donations/:id" element={<ProtectedRoute><DonationDetails /></ProtectedRoute>} />
            <Route path="/map" element={<LiveMap />} />
            <Route path="/about" element={<About />} />
          </Routes>
        </main>
        <NotificationPrompt />
        {/* Footer component should go here */}
      </div>
    </Router>
  );
}

export default App;
