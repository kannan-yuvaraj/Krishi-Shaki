import React, { useState } from 'react';
import { Button, Input } from '../../ui/Common';
import { OnboardingData } from '../../../types';
import { Upload, Image as ImageIcon, Info } from 'lucide-react';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

const cropTypes = ["Paddy (Rice)", "Coconut", "Banana", "Tomato", "Wheat", "Sugarcane"];

export const StepExistingCrop: React.FC<Props> = ({ data, updateData, next }) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const handleChange = (field: 'type' | 'ageDays', value: string | number) => {
    updateData({ crop: { ...data.crop, [field]: value } });
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (ev) => {
        setImagePreview(ev.target?.result as string);
      };
      reader.readAsDataURL(file);
      updateData({ crop: { ...data.crop, photos: [file] } });
    }
  };

  // FIX: Cast `data.crop.ageDays` to a number before comparison to handle cases where it's an empty string.
  const canProceed = data.crop.type && Number(data.crop.ageDays) > 0 && data.crop.photos.length > 0;

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Existing Crop Details</h2>
      <p className="text-gray-500 mb-6">Provide details about your crop currently in the field.</p>
      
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
        
        <Input 
          label="Crop Age (in days)"
          type="number"
          placeholder="e.g. 45"
          value={data.crop.ageDays}
          onChange={(e) => handleChange('ageDays', e.target.value)}
        />
        
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1.5">Upload a Clear Photo</label>
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-2/3">
                <div className="relative flex flex-col items-center justify-center h-40 border-2 border-dashed border-gray-300 rounded-2xl bg-gray-50 hover:bg-gray-100 transition-colors">
                   <input 
                    type="file" 
                    accept="image/*" 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    onChange={handleFileChange}
                   />
                   {imagePreview ? (
                     <img src={imagePreview} alt="Crop preview" className="w-full h-full object-cover rounded-2xl" />
                   ) : (
                     <div className="text-center">
                       <Upload size={32} className="text-primary mx-auto" />
                       <p className="font-medium text-gray-700 mt-2">Tap to upload image</p>
                       <p className="text-xs text-gray-400 mt-1">Required for initial health check</p>
                     </div>
                   )}
                </div>
            </div>
             <div className="w-full sm:w-1/3 p-3 bg-blue-50 text-blue-800 text-xs rounded-lg flex flex-col gap-2 border border-blue-100">
                <p className="font-bold flex items-center gap-1"><Info size={14}/> Photo Tips</p>
                <p>✓ Use good, natural light.</p>
                <p>✓ Focus on affected leaves.</p>
                <p>✓ Avoid blurry images.</p>
            </div>
          </div>
        </div>
      </div>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-8">
        Next
      </Button>
    </div>
  );
};