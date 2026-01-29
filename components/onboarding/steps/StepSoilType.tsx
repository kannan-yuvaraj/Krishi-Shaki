import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '../../ui/Common';
import { OnboardingData } from '../../../types';
import { Sun, Droplets, Wind, Mountain, Leaf } from 'lucide-react'; // Example icons

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

const soilTypes = [
  { name: 'Alluvial', description: 'Fertile, found near rivers', icon: <Droplets /> },
  { name: 'Black', description: 'Good for cotton, holds moisture', icon: <Sun /> },
  { name: 'Red', description: 'Less fertile, good for pulses', icon: <Mountain /> },
  { name: 'Laterite', description: 'Good for tea, coffee, coconut', icon: <Leaf /> },
  { name: 'Sandy', description: 'Drains quickly, needs more water', icon: <Wind /> },
  { name: 'Clay', description: 'Heavy, holds water well', icon: <div className="font-bold">C</div> },
];

export const StepSoilType: React.FC<Props> = ({ data, updateData, next }) => {
  const handleSelect = (soilType: string) => {
    updateData({ soilType });
  };
  
  const canProceed = !!data.soilType;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2 text-center">Soil Type</h2>
      <p className="text-gray-500 mb-8 text-center">Select the soil type that best describes your land.</p>
      
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {soilTypes.map(soil => (
          <button
            key={soil.name}
            onClick={() => handleSelect(soil.name)}
            className={`p-4 text-center rounded-2xl border-2 transition-all duration-200
              ${data.soilType === soil.name 
                ? 'bg-soft border-primary ring-2 ring-primary ring-offset-2' 
                : 'bg-white border-gray-200 hover:border-primary'
              }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3 text-primary
              ${data.soilType === soil.name ? 'bg-primary text-white' : 'bg-soft'}`}>
              {soil.icon}
            </div>
            <p className="font-bold text-sm text-gray-800">{soil.name}</p>
            <p className="text-xs text-gray-500 mt-1">{soil.description}</p>
          </button>
        ))}
      </div>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-10">
        Next
      </Button>
    </div>
  );
};