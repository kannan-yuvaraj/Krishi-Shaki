import React, { useState, useMemo, useEffect } from 'react';
import { Card, Button, Input } from '../ui/Common';
import { MOCK_LANDS } from '../../constants';
import { Land } from '../../types';
import { Droplets, Calendar, Sun, Clock, MapPin, Wind, Cloud, Thermometer, CheckCircle, Loader2, Save, Sprout } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHonorScore } from '../../contexts/HonorScoreContext';

// Mock data and constants
const MOCK_WEATHER = "Sunny";
const MOCK_FLOW_RATE_LPM = 50; // Liters per minute for a standard motor pump

interface FormDataType {
  date: string;
  weather: string;
  irrigationType: string;
  landId: string;
  runtimeHours: string;
  runtimeMinutes: string;
}

const initialFormState: FormDataType = {
  date: new Date().toISOString().split('T')[0],
  weather: MOCK_WEATHER,
  irrigationType: '',
  landId: '',
  runtimeHours: '',
  runtimeMinutes: ''
};

export const IrrigationLog: React.FC = () => {
  const [formData, setFormData] = useState<FormDataType>(initialFormState);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { logActivity } = useHonorScore();

  const selectedLand = useMemo(() => MOCK_LANDS.find(l => l.id === formData.landId), [formData.landId]);
  
  const calculatedWaterVolume = useMemo(() => {
    const hours = parseInt(formData.runtimeHours, 10) || 0;
    const minutes = parseInt(formData.runtimeMinutes, 10) || 0;
    if (hours < 0 || minutes < 0 || minutes > 59) return 0;
    const totalMinutes = (hours * 60) + minutes;
    return totalMinutes * MOCK_FLOW_RATE_LPM;
  }, [formData.runtimeHours, formData.runtimeMinutes]);

  const handleChange = (field: keyof FormDataType, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field] || errors.runtime) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        if (field.startsWith('runtime')) delete newErrors.runtime;
        return newErrors;
      });
    }
  };

  const validate = () => {
    const newErrors: { [key: string]: string } = {};
    if (!formData.irrigationType) newErrors.irrigationType = "Please select an irrigation method";
    if (!formData.landId) newErrors.landId = "Please select a field";
    const hours = parseInt(formData.runtimeHours, 10) || 0;
    const minutes = parseInt(formData.runtimeMinutes, 10) || 0;
    if (hours <= 0 && minutes <= 0) {
      newErrors.runtime = "Enter valid motor running time";
    }
    if (hours < 0 || minutes < 0 || minutes > 59) {
      newErrors.runtime = "Please enter a valid time";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setIsSuccess(false);

    setTimeout(() => {
      // In a real app, this data would be sent to a backend API
      console.log("Form Submitted:", { ...formData, calculatedWaterVolume });
      
      logActivity('LOG_IRRIGATION', 'Logged irrigation details');
      
      setIsSubmitting(false);
      setIsSuccess(true);
      
      setTimeout(() => {
        setIsSuccess(false);
        setFormData(initialFormState);
      }, 3000);
    }, 1500);
  };
  
  const FieldWrapper: React.FC<{ label: string; icon: React.ReactElement; children: React.ReactNode; error?: string; }> = ({ label, icon, children, error }) => (
    <div>
      <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-1.5">
        {/* FIX: Cast props to 'any' to resolve React.cloneElement typing issue with Lucide icons. */}
        {React.cloneElement(icon, { size: 16, className: "text-gray-400" } as any)}
        {label}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
      <div className="text-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Irrigation Log</h2>
        <p className="text-sm text-gray-500">Record irrigation activity and estimated water usage.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
        {/* Column 1: Inputs */}
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">Auto-filled Details</h3>
            <div className="space-y-4">
              <FieldWrapper label="Date" icon={<Calendar />}>
                <Input type="date" value={formData.date} readOnly className="bg-gray-100 cursor-not-allowed" />
              </FieldWrapper>
              <FieldWrapper label="Weather Condition" icon={<Sun />}>
                <select 
                  value={formData.weather}
                  onChange={(e) => handleChange('weather', e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none"
                >
                  {['Sunny', 'Cloudy', 'Rainy', 'Humid'].map(w => <option key={w} value={w}>{w}</option>)}
                </select>
              </FieldWrapper>
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2">Log Details</h3>
            <div className="space-y-4">
               <FieldWrapper label="Irrigation Method" icon={<Droplets />} error={errors.irrigationType}>
                 <select 
                   value={formData.irrigationType}
                   onChange={(e) => handleChange('irrigationType', e.target.value)}
                   className={`w-full px-4 py-2.5 rounded-xl border ${errors.irrigationType ? 'border-red-500' : 'border-gray-300'} bg-white focus:outline-none`}
                 >
                   <option value="">-- Select Method --</option>
                   {['Drip Irrigation', 'Sprinkler', 'Flood / Canal', 'Manual'].map(m => <option key={m} value={m}>{m}</option>)}
                 </select>
               </FieldWrapper>

               <FieldWrapper label="Land / Field" icon={<MapPin />} error={errors.landId}>
                 <select 
                   value={formData.landId}
                   onChange={(e) => handleChange('landId', e.target.value)}
                   className={`w-full px-4 py-2.5 rounded-xl border ${errors.landId ? 'border-red-500' : 'border-gray-300'} bg-white focus:outline-none`}
                 >
                   <option value="">-- Select Field --</option>
                   {MOCK_LANDS.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
                 </select>
                 {selectedLand && <p className="text-xs text-gray-500 mt-1">Area: {selectedLand.sizeAcres} acres | Crop: {selectedLand.crop}</p>}
               </FieldWrapper>

               <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-1.5">
                    <Clock size={16} className="text-gray-400" /> Motor Runtime
                </label>
                <div className="flex gap-2">
                    {/* FIX: Pass the error string from 'errors.runtime' to the 'error' prop instead of a boolean. */}
                    <Input type="number" placeholder="Hours" min="0" value={formData.runtimeHours} onChange={e => handleChange('runtimeHours', e.target.value)} error={errors.runtime} />
                    {/* FIX: Pass the error string from 'errors.runtime' to the 'error' prop instead of a boolean. */}
                    <Input type="number" placeholder="Minutes" min="0" max="59" value={formData.runtimeMinutes} onChange={e => handleChange('runtimeMinutes', e.target.value)} error={errors.runtime} />
                </div>
                {errors.runtime && <p className="text-xs text-red-500 mt-1">{errors.runtime}</p>}
               </div>
            </div>
          </Card>
        </div>
        
        {/* Column 2: Calculated Output */}
        <div className="space-y-4 md:sticky md:top-24">
          <Card className="bg-gradient-to-br from-blue-50 to-soft/30 border-primary">
            <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2"><Droplets size={16} className="text-primary"/> Estimated Water Used</h3>
            <div className="text-center bg-white p-4 rounded-xl border border-gray-200 shadow-inner">
               <p className="text-5xl font-bold text-primary tracking-tight">
                 {calculatedWaterVolume.toLocaleString()}
               </p>
               <p className="text-sm font-medium text-gray-500">Liters</p>
            </div>
            <p className="text-xs text-gray-500 mt-3 text-center">Calculated automatically based on motor runtime ({MOCK_FLOW_RATE_LPM} L/min flow rate).</p>
          </Card>
          <AnimatePresence>
            {isSuccess && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="flex items-center gap-3 p-4 bg-green-50 text-green-800 rounded-xl border border-green-200"
                >
                    <CheckCircle size={20} />
                    <p className="text-sm font-semibold">Irrigation log saved successfully!</p>
                </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
      
      <div className="mt-6">
        <Button 
          type="submit" 
          disabled={isSubmitting || isSuccess} 
          className="w-full py-3"
        >
          {isSubmitting ? <Loader2 size={20} className="animate-spin" /> : <Save size={18} />}
          {isSubmitting ? 'Saving...' : 'Save Irrigation Log'}
        </Button>
      </div>
    </form>
  );
};