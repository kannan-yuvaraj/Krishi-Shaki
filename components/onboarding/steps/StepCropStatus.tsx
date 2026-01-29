import React from 'react';
import { motion } from 'framer-motion';
import { Sprout, Leaf } from 'lucide-react';
import { OnboardingData } from '../../../types';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

export const StepCropStatus: React.FC<Props> = ({ updateData, next }) => {
  // Helper to reset crop data when this step is revisited
  // FIX: Explicitly typed `initialCropData` to match `OnboardingData['crop']` to fix type inference issues.
  const initialCropData: OnboardingData['crop'] = {
    status: null, type: '', sowingMonth: '', ageDays: '', photos: []
  };

  const handleSelect = (status: 'new' | 'existing') => {
    updateData({ crop: { ...initialCropData, status } });
    next();
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Crop Status</h2>
      <p className="text-center text-gray-500 mb-8">
        Are you starting a new crop cycle or do you have an existing crop in the field?
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          onClick={() => handleSelect('new')}
          className="w-full p-8 text-center bg-soft rounded-2xl border-2 border-transparent hover:border-primary hover:bg-white transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <Sprout size={48} className="mx-auto text-primary mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-primary">New Crop</h3>
          <p className="text-gray-600 mt-2">I am about to sow or have just sown a new crop.</p>
        </button>
        
        <button
          onClick={() => handleSelect('existing')}
          className="w-full p-8 text-center bg-gray-100 rounded-2xl border-2 border-transparent hover:border-gray-400 hover:bg-white transition-all duration-300 group focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
        >
          <Leaf size={48} className="mx-auto text-gray-700 mb-4 group-hover:scale-110 transition-transform" />
          <h3 className="text-xl font-bold text-gray-800">Existing Crop</h3>
          <p className="text-gray-600 mt-2">My crop is already growing in the field.</p>
        </button>
      </div>
    </div>
  );
};