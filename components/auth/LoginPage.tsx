import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input, Card } from '../ui/Common';
import { LogIn, Loader2 } from 'lucide-react';
import { MOCK_CONSUMER } from '../../constants';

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


export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setError('');

    // --- MOCK AUTHENTICATION LOGIC ---
    setTimeout(() => {
      if (email.toLowerCase() === 'farmer@krishi.sakhi' && password === 'password123') {
        navigate('/app');
      } else if (email.toLowerCase() === 'consumer@krishi.sakhi' && password === 'password123') {
        localStorage.setItem('krishi_consumer', JSON.stringify(MOCK_CONSUMER));
        navigate('/consumer');
      } else {
        setError('Invalid email or password. Please try again.');
        setIsLoading(false);
      }
    }, 1500);
  };
  
  const handleGoogleLogin = () => {
    setIsGoogleLoading(true);
    setError('');
    // Firebase logic would go here
    setTimeout(() => {
        // For demo, assume Google login is for a farmer
        navigate('/app');
    }, 1000)
  }

  return (
    <div className="min-h-screen bg-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md">
         <div className="text-center mb-8 cursor-pointer" onClick={() => navigate('/')}>
             <span className="bg-fresh text-white p-2 rounded-lg font-bold text-lg leading-none inline-block">KS</span>
             <span className="text-2xl font-bold text-primary ml-2">Krishi Sakhi</span>
         </div>
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Welcome Back!</h2>
          <p className="text-center text-gray-500 mb-6">Log in to your dashboard.</p>
          
          {error && (
            <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm text-center mb-4 border border-red-200">
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <Input 
              label="Email" 
              type="email" 
              placeholder="farmer@krishi.sakhi" 
              required 
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); }}
              disabled={isLoading}
            />
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
                <Link to="/forgot-password" tabIndex={-1} className="text-sm font-medium text-primary hover:underline">Forgot Password?</Link>
              </div>
              <Input 
                id="password"
                type="password" 
                placeholder="password123" 
                required 
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                disabled={isLoading}
              />
            </div>
            <Button type="submit" className="w-full !py-3 !text-base mt-2" disabled={isLoading}>
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <LogIn size={18} />}
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>

          <div className="flex items-center my-6">
            <div className="flex-grow border-t border-gray-300"></div>
            <span className="flex-shrink mx-4 text-sm text-gray-500">OR</span>
            <div className="flex-grow border-t border-gray-300"></div>
          </div>

          <Button variant="outline" className="w-full !py-3 !text-base" onClick={handleGoogleLogin} disabled={isGoogleLoading || isLoading}>
            {isGoogleLoading ? <Loader2 size={20} className="animate-spin" /> : <GoogleIcon />} 
            {isGoogleLoading ? 'Redirecting...' : 'Sign In with Google'}
          </Button>

          <p className="text-center text-sm text-gray-600 mt-8">
            Don't have an account?{' '}
            <Link to="/onboarding" className="font-semibold text-primary hover:underline">
              Sign up
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
};