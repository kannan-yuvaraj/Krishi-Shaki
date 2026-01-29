import React, { useState } from 'react';
import { Button, Input } from '../../ui/Common';
import { OnboardingData } from '../../../types';
import { Map } from 'lucide-react';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

export const StepLandDetails: React.FC<Props> = ({ data, updateData, next }) => {
  const [error, setError] = useState('');

  const handleChange = (field: 'area' | 'unit', value: string | number) => {
    updateData({ land: { ...data.land, [field]: value } });
    if(field === 'area' && Number(value) <= 0) {
      setError('Land area must be greater than zero.');
    } else {
      setError('');
    }
  };

  // FIX: Cast `data.land.area` to a number before comparison to handle cases where it's an empty string.
  const canProceed = Number(data.land.area) > 0 && !error;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Land Details</h2>
      <p className="text-gray-500 mb-6">Enter the total area of your farmland.</p>
      
      <div className="flex gap-4 items-end">
        <Input 
          label="Land Area"
          type="number"
          placeholder="e.g. 2.5"
          value={data.land.area}
          onChange={(e) => handleChange('area', e.target.value)}
          error={error}
          className="flex-grow"
        />
        
        <div className="flex bg-gray-100 p-1 rounded-xl">
          {(['acres', 'hectares'] as const).map(unit => (
            <button
              key={unit}
              onClick={() => handleChange('unit', unit)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                data.land.unit === unit 
                  ? 'bg-white text-primary shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {unit.charAt(0).toUpperCase() + unit.slice(1)}
            </button>
          ))}
        </div>
      </div>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-8">
        Next
      </Button>
    </div>
  );
};