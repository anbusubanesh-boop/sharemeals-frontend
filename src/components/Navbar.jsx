import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Leaf, User, PieChart, MapPin, Heart, ShoppingBag, LogOut, Package } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Donate', path: '/donate', icon: <Heart size={18} /> },
    { name: 'Request', path: '/request', icon: <ShoppingBag size={18} /> },
    { name: 'Live Map', path: '/map', icon: <MapPin size={18} /> },
    { name: 'About', path: '/about' },
  ];

  if (currentUser) {
    navLinks.splice(1, 0, { name: 'Dashboard', path: '/dashboard', icon: <PieChart size={18} /> });
  }

  if (currentUser?.role === 'volunteer' || currentUser?.role === 'ngo') {
    // Offset by 1 if Dashboard is added
    const index = currentUser ? 4 : 3;
    navLinks.splice(index, 0, { name: 'My Tasks', path: '/tasks', icon: <Package size={18} /> });
  }

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 glass-card`}>
      <div className="container mx-auto flex justify-between items-center bg-white/10 rounded-2xl px-6 py-2">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-primary p-2 rounded-xl group-hover:scale-110 transition-transform">
            <Leaf className="text-white" size={24} />
          </div>
          <span className="text-2xl font-bold tracking-tight text-text-dark">Share<span className="text-primary">Meal</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.path}
              className={`font-semibold text-sm transition-colors flex items-center gap-1.5 ${location.pathname === link.path ? 'text-primary' : 'text-text-gray hover:text-primary'}`}
            >
              {link.icon}
              {link.name}
            </Link>
          ))}
          {currentUser ? (
            <div className="flex items-center gap-4 ml-4">
              <span className="font-bold text-sm text-text-dark">Hi, {currentUser.firstName}</span>
              <button onClick={handleLogout} className="btn btn-outline border-border-color !px-3 !py-2 flex gap-1">
                <LogOut size={16} /> <span className="text-xs">Logout</span>
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary ml-4">
              <User size={18} />
              Join Now
            </Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="md:hidden text-text-dark" onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-b border-border-color overflow-hidden"
          >
            <div className="container py-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.path}
                  className="text-lg font-semibold text-text-gray py-2 flex items-center gap-3"
                  onClick={() => setIsOpen(false)}
                >
                  {link.icon}
                  {link.name}
                </Link>
              ))}
              {currentUser ? (
                <>
                  <div className="font-bold text-sm text-text-dark py-2">Hi, {currentUser.firstName}</div>
                  <button 
                    onClick={() => { handleLogout(); setIsOpen(false); }} 
                    className="btn btn-outline mt-2 w-full flex justify-center gap-2"
                  >
                    <LogOut size={18} /> Logout
                  </button>
                </>
              ) : (
                <Link to="/login" className="btn btn-primary mt-4 w-full" onClick={() => setIsOpen(false)}>
                  Join Now
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>


    </nav>
  );
};

export default Navbar;
