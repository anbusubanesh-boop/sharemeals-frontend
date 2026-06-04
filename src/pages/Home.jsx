import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Utensils, ArrowRight, ShieldCheck, Clock, MapPin, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { API_URL } from '../config';

const Home = () => {
  const [dbStats, setDbStats] = useState({
    mealsSaved: 0,
    activeDonors: 0,
    activeNGOs: 0,
    mealsSharedToday: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_URL}/api/stats/summary`);
        if (res.ok) {
          const data = await res.json();
          setDbStats(data);
        }
      } catch (err) {
        console.error('Error fetching summary stats:', err);
      }
    };
    fetchStats();
  }, []);

  const stats = [
    { label: 'Meals Saved', value: dbStats.mealsSaved > 0 ? `${dbStats.mealsSaved.toLocaleString()}+` : '0+', icon: <Utensils size={24} />, color: 'var(--primary)' },
    { label: 'Active Donors', value: dbStats.activeDonors > 0 ? `${dbStats.activeDonors.toLocaleString()}+` : '0+', icon: <Users size={24} />, color: '#3498db' },
  ];

  const steps = [
    { title: 'Donate', desc: 'Listing surplus food takes less than 2 minutes.', icon: <Utensils /> },
    { title: 'Pickup', desc: 'Volunteers and NGOs are notified to collect.', icon: <Clock /> },
    { title: 'Deliver', desc: 'Food is safely delivered to those in need.', icon: <Heart /> },
  ];

  return (
    <div className="home-page overflow-x-hidden pt-24">
      {/* Hero Section */}
      <section className="hero py-16 md:py-32 relative overflow-hidden">
        <div className="container relative z-10 flex flex-col md:flex-row items-center gap-12">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="md:w-1/2"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-green-50 text-primary border border-green-100 rounded-full text-xs font-bold mb-6">
              <ShieldCheck size={14} /> TRUSTED BY {dbStats.activeNGOs > 0 ? `${dbStats.activeNGOs} REGISTERED` : 'VERIFIED'} NGOs
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold leading-tight mb-6">
              Save <span className="text-primary">Food</span>, <br />
              Save <span className="text-primary">Lives</span>.
            </h1>
            <p className="text-xl text-text-gray mb-8 max-w-lg">
              Join the movement to reduce food waste. Connect with local donors, volunteers, and NGOs to share surplus food with those in need.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link to="/donate" className="btn btn-primary px-8 py-4 text-lg">
                Donate Food <ArrowRight size={20} />
              </Link>
              <Link to="/request" className="btn btn-outline px-8 py-4 text-lg">
                Request Food
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="md:w-1/2 relative"
          >
            <div className="hero-img-container rounded-3xl overflow-hidden shadow-2xl relative z-10">
              <img
                src="https://tse1.mm.bing.net/th/id/OIP.RI66F45duLSOS7fNlEoCrQHaE7?rs=1&pid=ImgDetMain&o=7&rm=3"
                alt="Food Sharing"
                className="w-full h-auto object-cover transform hover:scale-110 transition-transform duration-700"
              />
            </div>
            {/* Floating stats card */}
            <div className="absolute -bottom-8 -left-8 glass-card p-6 animate-bounce-subtle z-20 hidden md:block">
              <div className="flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full text-primary">
                  <Utensils size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold opacity-70">Meals Shared Today</p>
                  <p className="text-2xl font-black">{dbStats.mealsSharedToday}</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Bg decorations */}
        <div className="absolute top-0 right-0 -z-1 w-96 h-96 bg-primary/5 blur-[100px] rounded-full" />
        <div className="absolute bottom-0 left-0 -z-1 w-96 h-96 bg-secondary/5 blur-[100px] rounded-full" />
      </section>

      {/* Stats Section */}
      <section className="stats py-20 bg-white border-y border-border-color">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, idx) => (
              <motion.div
                key={idx}
                whileHover={{ y: -5 }}
                className="stat-card glass-card p-8 text-center flex flex-col items-center border-none shadow-sm hover:shadow-lg transition-shadow"
              >
                <div className="p-4 rounded-2xl mb-4" style={{ backgroundColor: `${stat.color}15`, color: stat.color }}>
                  {stat.icon}
                </div>
                <h3 className="text-3xl font-black mb-1">{stat.value}</h3>
                <p className="text-text-gray font-semibold">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-it-works py-24 mb-16">
        <div className="container">
          <h2 className="section-title">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 relative">
            {/* Connector lines (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-1/4 right-1/4 h-0.5 border-t-2 border-dashed border-gray-200 -z-1 transform -translate-y-8" />

            {steps.map((step, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center text-primary mb-6 relative z-10 border-4 border-primary/10">
                  {step.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{step.title}</h3>
                <p className="text-text-gray max-w-xs">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>


      {/* Advanced Tracking Feature Section */}
      <section className="tracking-feature py-24 bg-bg-light relative overflow-hidden">
        <div className="container relative z-10 flex flex-col lg:flex-row items-center gap-16">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="lg:w-1/2"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-secondary/10 text-secondary border border-secondary/20 rounded-full text-xs font-black mb-6 uppercase tracking-widest">
              <MapPin size={14} /> Live GPS Integration
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-6 leading-tight">
              Real-Time Delivery Tracking <br /> & Live Rider Navigation
            </h2>
            <p className="text-lg text-text-gray font-semibold mb-10 leading-relaxed">
              The platform provides real-time tracking of food pickup and delivery using GPS integration, enabling donors and NGOs to monitor delivery personnel location and estimated arrival time.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                'Estimated Arrival Time (ETA)',
                'Dynamic Food Pickup System',
                'Geo-Location Based Tracking',
                'Instant Delivery Monitoring',
                'Smart Route Optimization'
              ].map((feature, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-6 h-6 rounded-full bg-secondary text-white flex items-center justify-center shrink-0">
                    <ShieldCheck size={14} />
                  </div>
                  <span className="font-bold text-text-dark">{feature}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="lg:w-1/2 relative w-full h-[400px] md:h-[500px]"
          >
            <div className="absolute inset-0 rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
              {/* Decorative map representation */}
              <div className="w-full h-full bg-[#e5e3df] relative">
                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
                <div className="absolute top-1/4 left-1/4 w-32 h-32 bg-primary/20 rounded-full animate-ping"></div>
                <div className="absolute top-1/4 left-1/4 bg-primary text-white p-3 rounded-full shadow-lg z-10">
                  <Utensils size={24} />
                </div>
                
                <svg className="absolute top-[25%] left-[25%] w-[50%] h-[50%] overflow-visible z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path d="M 0,0 Q 50,20 100,100" fill="none" stroke="var(--secondary)" strokeWidth="4" strokeDasharray="8 8" className="animate-pulse" />
                </svg>

                <div className="absolute bottom-1/4 right-1/4 w-32 h-32 bg-secondary/20 rounded-full animate-ping" style={{ animationDelay: '0.5s' }}></div>
                <div className="absolute bottom-1/4 right-1/4 bg-secondary text-white p-3 rounded-full shadow-lg z-10">
                  <Truck size={24} />
                </div>
                
                {/* ETA Floating Card */}
                <div className="absolute bottom-10 left-10 glass-card p-4 flex items-center gap-4 bg-white/90 z-20 shadow-xl">
                  <div className="bg-green-100 text-green-600 p-2 rounded-xl">
                    <Clock size={20} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-text-light uppercase tracking-wider">Live ETA</p>
                    <p className="text-xl font-black">12 Mins</p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

    </div>
  );
};

export default Home;
