import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Heart, ArrowRight, UserPlus, LogIn, Globe, Users, ShieldCheck, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Signup = () => {
  const [role, setRole] = useState('donor');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('');
  const [foodPreference, setFoodPreference] = useState('all');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { signup } = useAuth();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);
    const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/;
    if (!password || !strongPasswordRegex.test(password)) {
      setError('Password must be at least 8 characters long, and include uppercase, lowercase, number, and special character');
      return;
    }
    try {
      await signup({ role, firstName, lastName, email, password, location, foodPreference, phoneNumber });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const roles = [
    { id: 'donor', title: 'Donor', desc: 'Households / Restaurants' },
    { id: 'ngo', title: 'NGO / Volunteer', desc: 'Collectors / Distributors' },
  ];

  return (
    <div className="signup-page pt-32 h-screen flex items-center justify-center p-6 bg-primary/5">
      <div className="container max-w-5xl flex gap-12 items-center">
        {/* Right Side: Visual */}
        <div className="hidden md:flex md:w-1/2 flex-col gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
              Join the <span className="text-primary">Movement</span>.
            </h1>
            <p className="text-lg text-text-gray mb-8">
              Become part of a community that fights food waste. Whether you're a donor or a volunteer, your contribution matters.
            </p>
            
            <div className="flex flex-col gap-4">
              {[
                { icon: <Heart size={20} />, text: 'Surplus food saved from waste' },
                { icon: <Users size={20} />, text: 'Connected to verified local NGOs' },
                { icon: <ShieldCheck size={20} />, text: 'Secure & Verified Platform' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 font-bold text-sm text-text-gray">
                  <div className="text-primary">{item.icon}</div>
                  {item.text}
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Form Container */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full md:w-1/2 glass-card p-12 border-none shadow-2xl bg-white"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black mb-1">Create Account</h2>
            <p className="text-sm text-text-gray font-semibold">Join ShareMeal today and start sharing</p>
          </div>

          {error && (
            <div className="mb-4 p-4 text-sm font-semibold text-red-600 bg-red-100 rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleSignup} className="flex flex-col gap-5">
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">I am signing up as a:</label>
              <div className="grid grid-cols-2 gap-4">
                {roles.map(r => (
                  <button 
                    key={r.id}
                    type="button"
                    onClick={() => setRole(r.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${role === r.id ? 'border-primary bg-primary/5' : 'border-border-color hover:border-primary/50'}`}
                  >
                    <div className="font-bold text-sm mb-1">{r.title}</div>
                    <div className="text-[10px] text-text-gray">{r.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">First Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Last Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Password</label>
              <div className="relative">
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Phone Number</label>
              <div className="relative">
                <input 
                  type="tel" 
                  required
                  placeholder="+1234567890"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                />
                <LogIn className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Location (Optional)</label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="City, Area"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                />
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Food Preference</label>
              <div className="flex gap-4">
                <button 
                  type="button"
                  onClick={() => setFoodPreference('all')}
                  className={`flex-1 p-3 rounded-xl border-2 transition-all font-bold text-sm ${foodPreference === 'all' ? 'border-primary bg-primary/5 text-primary' : 'border-border-color text-text-gray hover:border-primary/50'}`}
                >
                  All
                </button>
                <button 
                  type="button"
                  onClick={() => setFoodPreference('veg')}
                  className={`flex-1 p-3 rounded-xl border-2 transition-all font-bold text-sm ${foodPreference === 'veg' ? 'border-primary bg-primary/5 text-primary' : 'border-border-color text-text-gray hover:border-primary/50'}`}
                >
                  Veg
                </button>
                <button 
                  type="button"
                  onClick={() => setFoodPreference('non-veg')}
                  className={`flex-1 p-3 rounded-xl border-2 transition-all font-bold text-sm ${foodPreference === 'non-veg' ? 'border-primary bg-primary/5 text-primary' : 'border-border-color text-text-gray hover:border-primary/50'}`}
                >
                  Non-Veg
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full py-4 text-lg mt-2">
              Get Started <UserPlus size={20} />
            </button>
          </form>

          <p className="mt-8 text-center text-sm font-semibold text-text-gray">
            Already have an account? <Link to="/login" className="text-primary hover:underline font-bold">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Signup;
