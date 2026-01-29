import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, PartyPopper } from 'lucide-react';
import { Button } from '../../ui/Common';
import { OnboardingData } from '../../../types';

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

// FIX: Define variants for framer-motion animations to fix prop type errors.
const iconVariants = {
  hidden: { scale: 0.5, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
};

export const StepComplete: React.FC<Props> = ({ data, finish }) => {
  return (
    <div className="text-center py-8">
       <motion.div
        variants={iconVariants}
        initial="hidden"
        animate="visible"
        transition={{ type: 'spring', stiffness: 260, damping: 20, delay: 0.2 }}
       >
        <PartyPopper size={64} className="mx-auto text-yellow-500 mb-4" />
      </motion.div>
      
      <h2 className="text-3xl font-bold text-gray-800 mb-3">You're all set!</h2>
      <p className="text-gray-600 mb-8 max-w-md mx-auto">
        Your {data.userType} profile has been created successfully. Welcome to the future of farming.
      </p>
      
      <Button onClick={finish} size="lg" className="shadow-lg shadow-primary/20">
        Go to my Dashboard
      </Button>
    </div>
  );
};