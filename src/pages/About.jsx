import React from 'react';
import { motion } from 'framer-motion';
import { Heart, Users, Globe, Shield, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const About = () => {
  return (
    <div className="about-page pt-32 pb-20 overflow-hidden">
      <div className="container max-w-5xl">
        <div className="text-center mb-16">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-extrabold mb-4"
          >
            Our <span className="text-primary">Mission</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-text-gray max-w-2xl mx-auto"
          >
            We believe that no good food should go to waste when there are people going hungry. ShareMeal bridges the gap between surplus and scarcity.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center mb-20">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <img
              src="https://assets.thehansindia.com/h-upload/2022/09/04/1310875-food.jpg"
              alt="Community Sharing"
              className="rounded-3xl shadow-xl w-full"
            />
          </motion.div>
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-6"
          >
            <h2 className="text-3xl font-bold">Why We Started</h2>
            <p className="text-text-gray">
              Every day, tons of perfectly good food are thrown away by households and restaurants, while millions struggle with food insecurity. ShareMeal was born out of a simple idea: what if we could easily connect those with extra food to those who need it?
            </p>
            <p className="text-text-gray">
              Our platform empowers individuals and businesses to easily donate their surplus food, and enables NGOs and volunteers to efficiently collect and distribute it.
            </p>
            <div className="flex gap-4 mt-4">
              <Link to="/donate" className="btn btn-primary">
                Become a Donor
              </Link>
            </div>
          </motion.div>
        </div>

        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-8">Our Core Values</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-8 border-none flex flex-col items-center">
              <div className="bg-primary/10 p-4 rounded-full text-primary mb-4">
                <Heart size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Compassion</h3>
              <p className="text-sm text-text-gray">We are driven by empathy and a genuine desire to help those in our communities.</p>
            </div>
            <div className="glass-card p-8 border-none flex flex-col items-center">
              <div className="bg-secondary/10 p-4 rounded-full text-secondary mb-4">
                <Globe size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Sustainability</h3>
              <p className="text-sm text-text-gray">Reducing food waste is crucial for our planet. We strive for a more sustainable future.</p>
            </div>
            <div className="glass-card p-8 border-none flex flex-col items-center">
              <div className="bg-accent/10 p-4 rounded-full text-accent mb-4">
                <Shield size={32} />
              </div>
              <h3 className="text-xl font-bold mb-2">Trust</h3>
              <p className="text-sm text-text-gray">We build secure and transparent systems to ensure food safety and reliable distribution.</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default About;
