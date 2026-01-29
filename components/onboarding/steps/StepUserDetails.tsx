import React from 'react';
import { Button, Input } from '../../ui/Common';
import { OnboardingData } from '../../../types';

// Mock Google SVG icon
const GoogleIcon = () => (
  <svg className="w-5 h-5" viewBox="0 0 48 48">
    <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12
	c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24
	c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></path>
    <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657
	C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></path>
    <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36
	c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></path>
    <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574
	c0,0,0.001-0.001,0.002-0.001l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z"></path>
  </svg>
);

// FIX: Standardize props for all onboarding steps to ensure type compatibility.
interface Props {
  data: OnboardingData;
  updateData: (data: Partial<OnboardingData>) => void;
  next: () => void;
  finish: () => void;
}

export const StepUserDetails: React.FC<Props> = ({ data, updateData, next }) => {
  
  const handleChange = (field: keyof OnboardingData, value: string) => {
    updateData({ [field]: value });
  };
  
  const canProceed = data.name && data.phone && data.email && data.password && data.password.length >= 6;

  const handleGoogleSignup = () => {
    // In a real app, this would trigger Firebase auth flow.
    // We'll just mock it and move to the next step.
    updateData({
        name: 'Google User',
        email: 'user@google.com',
        phone: '1234567890'
    })
    next();
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">Create Your Account</h2>
      <p className="text-gray-500 mb-6">Let's get you set up. This will be used to log in.</p>
      
      <div className="space-y-4">
        <Input 
          label="Full Name" 
          placeholder="e.g. Rajesh Kumar" 
          value={data.name}
          onChange={(e) => handleChange('name', e.target.value)}
        />
        <Input 
          label="Phone Number" 
          type="tel"
          placeholder="e.g. 9876543210" 
          value={data.phone}
          onChange={(e) => handleChange('phone', e.target.value)}
        />
        <Input 
          label="Email Address" 
          type="email"
          placeholder="e.g. rajesh@myfarm.com" 
          value={data.email}
          onChange={(e) => handleChange('email', e.target.value)}
        />
        <Input 
          label="Password" 
          type="password"
          placeholder="Min. 6 characters" 
          value={data.password || ''}
          onChange={(e) => handleChange('password', e.target.value)}
        />
      </div>

       <div className="flex items-center my-6">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink mx-4 text-sm text-gray-500">OR</span>
            <div className="flex-grow border-t border-gray-300"></div>
      </div>
       <Button variant="outline" className="w-full !py-3 !text-base" onClick={handleGoogleSignup}>
         <GoogleIcon /> Sign Up with Google
       </Button>
      
      <Button onClick={next} disabled={!canProceed} className="w-full mt-4">
        Continue
      </Button>
    </div>
  );
};