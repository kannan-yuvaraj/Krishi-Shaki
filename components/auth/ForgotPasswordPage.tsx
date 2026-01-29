import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button, Input, Card } from '../ui/Common';
import { Mail, Loader2, ArrowLeft } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleResetRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    setIsLoading(true);
    setMessage('');

    // --- MOCK API CALL ---
    setTimeout(() => {
      setIsLoading(false);
      setMessage(`If an account exists for ${email}, a password reset link has been sent.`);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-soft flex items-center justify-center p-4">
      <div className="w-full max-w-md">
         <div className="text-center mb-8 cursor-pointer" onClick={() => navigate('/')}>
             <span className="bg-fresh text-white p-2 rounded-lg font-bold text-lg leading-none inline-block">KS</span>
             <span className="text-2xl font-bold text-primary ml-2">Krishi Sakhi</span>
         </div>
        <Card className="p-8">
          <h2 className="text-2xl font-bold text-center text-gray-800 mb-2">Reset Password</h2>
          
          {message ? (
             <div className="bg-green-50 text-green-800 p-3 rounded-lg text-sm text-center mb-6 border border-green-200">
               {message}
             </div>
          ) : (
            <p className="text-center text-gray-500 mb-6">Enter your email to receive a reset link.</p>
          )}

          <form onSubmit={handleResetRequest} className="space-y-4">
            <Input 
              label="Email" 
              type="email" 
              placeholder="you@example.com" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading || !!message}
            />
            <Button type="submit" className="w-full !py-3 !text-base mt-2" disabled={isLoading || !email || !!message}>
              {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Mail size={18} />}
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </Button>
          </form>

          <div className="text-center mt-6">
            <Link to="/login" className="font-semibold text-primary hover:underline text-sm flex items-center justify-center gap-1">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
};