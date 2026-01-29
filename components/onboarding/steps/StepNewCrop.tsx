import React from 'react';
import { Button } from '../../ui/Common';
import { OnboardingData } from '../../../types';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

const cropTypes = ["Paddy (Rice)", "Coconut", "Banana", "Tomato", "Wheat", "Sugarcane"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export const StepNewCrop: React.FC<Props> = ({ data, updateData, next }) => {
  const handleChange = (field: 'type' | 'sowingMonth', value: string) => {
    updateData({ crop: { ...data.crop, [field]: value } });
  };
  
  const canProceed = data.crop.type && data.crop.sowingMonth;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">New Crop Details</h2>
      <p className="text-gray-500 mb-6">Let's get the basic details of your new crop cycle.</p>
      
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Crop Type</label>
          <select 
            value={data.crop.type}
            onChange={(e) => handleChange('type', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none"
          >
            <option value="">-- Select Crop --</option>
            {cropTypes.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Sowing Month</label>
          <select 
            value={data.crop.sowingMonth}
            onChange={(e) => handleChange('sowingMonth', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none"
          >
            <option value="">-- Select Month --</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
      </div>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-8">
        Next
      </Button>
    </div>
  );
};