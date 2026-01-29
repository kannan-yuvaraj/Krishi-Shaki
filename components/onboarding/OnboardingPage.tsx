import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ui/Common';
import { OnboardingData } from '../../types';

// Import steps
import { StepUserType } from './steps/StepUserType';
import { StepUserDetails } from './steps/StepUserDetails';
import { StepLocation } from './steps/StepLocation';
import { StepSoilType } from './steps/StepSoilType';
import { StepLandDetails } from './steps/StepLandDetails';
import { StepCropStatus } from './steps/StepCropStatus';
import { StepNewCrop } from './steps/StepNewCrop';
import { StepExistingCrop } from './steps/StepExistingCrop';
import { StepComplete } from './steps/StepComplete';

const initialData: OnboardingData = {
  userType: null,
  name: '',
  phone: '',
  email: '',
  password: '',
  location: { state: '', district: '' },
  land: { area: '', unit: 'acres' },
  soilType: '',
  crop: { status: null, type: '', sowingMonth: '', ageDays: '', photos: [] },
};

const stepVariants = {
  hidden: { opacity: 0, x: 50 },
  visible: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -50 },
};

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState<OnboardingData>(() => {
    const savedData = localStorage.getItem('onboarding_data');
    return savedData ? JSON.parse(savedData) : initialData;
  });

  useEffect(() => {
    localStorage.setItem('onboarding_data', JSON.stringify(data));
  }, [data]);

  const updateData = (update: Partial<OnboardingData>) => {
    setData((prev) => ({ ...prev, ...update }));
  };

  const getSteps = () => {
    const flow = [
        { component: StepUserType, title: "Who are you?" },
    ];

    if (!data.userType) return flow;
    
    flow.push({ component: StepUserDetails, title: "Create Your Account" });

    if (data.userType === 'consumer') {
        flow.push({ component: StepComplete, title: "Welcome!" });
        return flow;
    }

    if (data.userType === 'farmer') {
        flow.push(
            { component: StepLocation, title: "Where is your farm located?" },
            { component: StepLandDetails, title: "Tell us about your land" },
            { component: StepSoilType, title: "What is your primary soil type?" },
            { component: StepCropStatus, title: "What's the status of your crop?" }
        );

        if (data.crop.status === 'new') {
            flow.push({ component: StepNewCrop, title: "New Crop Details" });
        } else if (data.crop.status === 'existing') {
            flow.push({ component: StepExistingCrop, title: "Existing Crop Details" });
        }
        
        flow.push({ component: StepComplete, title: "Setup Complete!" });
        return flow;
    }
    
    return flow;
  };
  
  const steps = getSteps();
  const CurrentStepComponent = steps[step - 1]?.component;
  
  const totalSteps = steps.length > 1 ? steps.length - 1 : 1;
  const progress = Math.min(((step - 1) / totalSteps) * 100, 100);

  const next = () => setStep(s => Math.min(s + 1, steps.length));
  const back = () => setStep(s => Math.max(s - 1, 1));
  
  const handleFinish = () => {
    if (data.userType === 'farmer') {
        const profile = {
            id: `F-${Date.now().toString().slice(-4)}`,
            name: data.name,
            location: `${data.location.district}, ${data.location.state}`,
            language: 'en',
            experienceYears: 1,
            trustScore: 75,
            phone: data.phone,
            email: data.email
        };
        localStorage.setItem('krishi_farmer', JSON.stringify(profile));
        localStorage.removeItem('onboarding_data');
        navigate('/app');
    } else if (data.userType === 'consumer') {
        const profile = {
          id: `C-${Date.now().toString().slice(-4)}`,
          name: data.name,
          location: 'Kochi, Kerala', // Mock location for new consumer
          preferences: ['Organic', 'Local'],
          lastPurchaseDate: new Date().toISOString().split('T')[0],
        };
        localStorage.setItem('krishi_consumer', JSON.stringify(profile));
        localStorage.removeItem('onboarding_data');
        navigate('/consumer');
    } else {
        localStorage.removeItem('onboarding_data');
        navigate('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header and Progress Bar (hidden on the last step) */}
        {step < steps.length && (
            <>
                <div className="px-4 mb-4 flex justify-between items-center">
                  {step > 1 ? (
                    <Button variant="ghost" size="sm" onClick={back}><ArrowLeft size={16} className="mr-1" /> Back</Button>
                  ) : <div/>}
                   <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
                     <span className="bg-fresh text-white p-2 rounded-lg font-bold text-lg leading-none">KS</span>
                     <span className="text-xl font-bold text-primary">Krishi Sakhi</span>
                   </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-8">
                    <motion.div
                    className="bg-primary h-2 rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: `${progress}%` }}
                    transition={{ ease: "easeInOut", duration: 0.5 }}
                    />
                </div>
            </>
        )}

        {/* Step Content */}
        <motion.div
          key={step}
          variants={stepVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="bg-white rounded-2xl shadow-soft border p-6 md:p-10"
        >
          {CurrentStepComponent && <CurrentStepComponent data={data} updateData={updateData} next={next} finish={handleFinish} />}
        </motion.div>
      </div>
    </div>
  );
};