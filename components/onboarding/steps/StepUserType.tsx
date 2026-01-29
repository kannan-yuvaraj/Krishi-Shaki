import React from 'react';
import { motion } from 'framer-motion';
import { User, Tractor } from 'lucide-react';
import { OnboardingData } from '../../../types';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export const StepUserType: React.FC<Props> = ({ updateData, next }) => {
  
  const handleSelect = (userType: 'farmer' | 'consumer') => {
    updateData({ userType });
    next();
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={{ visible: { transition: { staggerChildren: 0.2 } } }}
    >
      <motion.h2 variants={cardVariants} className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-2">
        Welcome to Krishi Sakhi!
      </motion.h2>
      <motion.p variants={cardVariants} className="text-center text-gray-500 mb-8">
        Please select your role to get started.
      </motion.p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <motion.div variants={cardVariants}>
          <button
            onClick={() => handleSelect('farmer')}
            className="w-full h-full p-8 text-center bg-soft rounded-2xl border-2 border-transparent hover:border-primary hover:bg-white transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
          >
            <Tractor size={48} className="mx-auto text-primary mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-primary">I am a Farmer</h3>
            <p className="text-gray-600 mt-2">Access AI tools, market prices, and manage your farm.</p>
          </button>
        </motion.div>
        
        <motion.div variants={cardVariants}>
          <button
            onClick={() => handleSelect('consumer')}
            className="w-full h-full p-8 text-center bg-gray-100 rounded-2xl border-2 border-transparent hover:border-gray-400 hover:bg-white transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
          >
            <User size={48} className="mx-auto text-gray-700 mb-4 group-hover:scale-110 transition-transform" />
            <h3 className="text-xl font-bold text-gray-800">I am a Consumer</h3>
            <p className="text-gray-600 mt-2">Verify produce freshness and connect with trusted farmers.</p>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
};