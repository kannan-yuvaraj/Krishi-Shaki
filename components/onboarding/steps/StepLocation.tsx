import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, LocateFixed, Loader2 } from 'lucide-react';
import { Button, Input } from '../../ui/Common';
import { OnboardingData } from '../../../types';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

const indianStates = ["Kerala", "Tamil Nadu", "Karnataka", "Andhra Pradesh", "Telangana", "Maharashtra"];
const districtsByState: { [key: string]: string[] } = {
  "Kerala": ["Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam", "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode", "Wayanad", "Kannur", "Kasaragod"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai"],
  "Karnataka": ["Bangalore", "Mysore", "Mangalore"],
};

export const StepLocation: React.FC<Props> = ({ data, updateData, next }) => {
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState('');

  const handleGPS = () => {
    setIsLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        // In a real app, you would reverse-geocode this. Here we'll mock it.
        updateData({
          location: {
            ...data.location,
            state: 'Kerala',
            district: 'Palakkad',
            gps: { lat: latitude, lon: longitude },
          },
        });
        setIsLocating(false);
      },
      (err) => {
        setError('Could not get location. Please enable permissions or enter manually.');
        setIsLocating(false);
      },
      { timeout: 10000 }
    );
  };

  const handleChange = (field: 'state' | 'district' | 'village', value: string) => {
    const newLocation = { ...data.location, [field]: value };
    if (field === 'state') newLocation.district = ''; // Reset district on state change
    updateData({ location: newLocation });
  };
  
  const canProceed = data.location.state && data.location.district;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Farm Location</h2>
      <p className="text-gray-500 mb-6">Accurate location helps us provide tailored advice.</p>
      
      <Button variant="outline" className="w-full mb-6" onClick={handleGPS} disabled={isLocating}>
        {isLocating ? <Loader2 size={20} className="animate-spin" /> : <LocateFixed size={20} />}
        {isLocating ? 'Detecting Location...' : 'Use my Current Location (Recommended)'}
      </Button>
      {error && <p className="text-sm text-red-500 text-center -mt-4 mb-4">{error}</p>}

      <div className="flex items-center text-gray-400 mb-6">
        <div className="flex-grow border-t border-gray-300"></div>
        <span className="flex-shrink mx-4 text-sm font-semibold">OR</span>
        <div className="flex-grow border-t border-gray-300"></div>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">State</label>
          <select 
            value={data.location.state}
            onChange={(e) => handleChange('state', e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none"
          >
            <option value="">-- Select State --</option>
            {indianStates.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">District</label>
          <select 
            value={data.location.district}
            onChange={(e) => handleChange('district', e.target.value)}
            disabled={!data.location.state}
            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none disabled:bg-gray-100"
          >
            <option value="">-- Select District --</option>
            {(districtsByState[data.location.state] || []).map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        
        <Input 
          label="Village / Taluk (Optional)"
          placeholder="e.g. Alathur"
          value={data.location.village || ''}
          onChange={(e) => handleChange('village', e.target.value)}
        />
      </div>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-8">
        Next
      </Button>
    </div>
  );
};