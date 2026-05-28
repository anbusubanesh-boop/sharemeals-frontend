import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, Heart, ArrowRight, UserPlus, LogIn, Globe, Users, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="login-page pt-32 h-screen flex items-center justify-center p-6 bg-primary/5">
      <div className="container max-w-5xl flex gap-12 items-center">
        {/* Left Side: Branding/Visual */}
        <div className="hidden md:flex md:w-1/2 flex-col gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
              Welcome back to <span className="text-primary">ShareMeal</span>.
            </h1>
            <p className="text-lg text-text-gray mb-8">
              Log in to manage your donations or browse available food in your community.
            </p>
            
            <div className="flex flex-col gap-4">
               {[
                 { icon: <Heart size={20} />, text: 'Over 12k meals saved' },
                 { icon: <Users size={20} />, text: 'Connected to 500+ NGOs' },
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

        {/* Right Side: Form */}
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full md:w-1/2 glass-card p-12 border-none shadow-2xl bg-white"
        >
          <div className="text-center mb-8">
            <h2 className="text-2xl font-black mb-1">Account Login</h2>
            <p className="text-sm text-text-gray font-semibold">Enter your credentials to access your dashboard</p>
          </div>

          {error && (
            <div className="mb-4 p-4 text-sm font-semibold text-red-600 bg-red-100 rounded-xl border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="flex flex-col gap-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-text-light mb-2">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  required
                  placeholder="name@example.com"
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-black uppercase tracking-widest text-text-light">Password</label>
                <button className="text-[10px] font-bold text-primary hover:underline">Forgot Password?</button>
              </div>
              <div className="relative">
                <input 
                  type="password" 
                  required
                  placeholder="••••••••"
                  className="w-full px-4 py-4 rounded-xl bg-bg-light border border-border-color focus:border-primary outline-none transition-all pl-12 font-semibold"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-text-light" size={18} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-full py-4 text-lg mt-2">
              Sign In <LogIn size={20} />
            </button>
          </form>

          <div className="relative my-8 text-center">
            <span className="absolute inset-0 flex items-center"><span className="w-full border-t border-border-color"></span></span>
            <span className="relative px-4 text-xs font-bold text-text-light bg-white">OR CONTINUE WITH</span>
          </div>

          <div className="flex gap-4">
            <button className="btn-outline border-border-color flex-1 py-3 text-sm flex items-center justify-center gap-2"><Globe size={18} /> Social Login</button>
            <button className="btn-outline border-border-color flex-1 py-3 text-sm flex items-center justify-center gap-2">Google</button>
          </div>

          <p className="mt-8 text-center text-sm font-semibold text-text-gray">
            Don't have an account? <Link to="/signup" className="text-primary hover:underline font-bold">Sign up now</Link>
          </p>
        </motion.div>
      </div>
      
    </div>
  );
};

export default Login;
