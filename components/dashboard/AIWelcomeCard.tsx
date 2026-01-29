import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, ArrowRight } from 'lucide-react';
import { Button } from '../ui/Common';

interface AIWelcomeCardProps {
  onAskAI: () => void;
}

// FIX: Define variants for framer-motion animations to fix prop type errors.
const messageVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const AIWelcomeCard: React.FC<AIWelcomeCardProps> = ({ onAskAI }) => {
  const messages = [
    "👋 Welcome back! Your crops are healthier than 68% of farms nearby.",
    "📈 Rice prices are trending up this week in Palakkad market.",
    "⚠️ Slight pest activity detected 12km away. Stay alert.",
    "🌧️ Light rain expected tomorrow. Good for fertilizer application."
  ];

  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % messages.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [messages.length]);

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#E8F5E9] to-[#F9FBF9] border-2 border-ai/20 shadow-glow p-6 md:p-8">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-ai/5 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
      
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
        <div className="flex-1 w-full">
          <div className="flex items-center gap-2 mb-3">
             <div className="p-1.5 bg-ai/10 rounded-lg">
                <Sparkles size={18} className="text-ai animate-pulse" />
             </div>
             <span className="text-sm font-semibold text-ai uppercase tracking-wider">AI Insights</span>
          </div>
          
          <div className="h-20 flex items-center">
            <AnimatePresence mode="wait">
              <motion.h2
                key={currentIndex}
                variants={messageVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.5 }}
                className="text-xl md:text-2xl font-bold text-dark leading-snug"
              >
                {messages[currentIndex]}
              </motion.h2>
            </AnimatePresence>
          </div>
          
          <div className="flex gap-2 mt-2">
            {messages.map((_, idx) => (
              <div 
                key={idx}
                className={`h-1 rounded-full transition-all duration-500 ${idx === currentIndex ? 'w-8 bg-ai' : 'w-2 bg-gray-300'}`}
              />
            ))}
          </div>
        </div>

        <Button onClick={onAskAI} className="bg-ai hover:bg-blue-600 text-white shadow-lg shadow-blue-200 w-full md:w-auto shrink-0 group">
          Ask Krishi AI
          <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
    </div>
  );
};