import React from 'react';
import { BrainCircuit } from 'lucide-react';

export const AIInsightsPage: React.FC = () => (
  <div className="flex flex-col items-center justify-center h-full text-center text-gray-500 animate-in fade-in duration-500">
    <BrainCircuit size={48} className="text-gray-400 mb-4" />
    <h2 className="text-2xl font-bold text-gray-400">Central AI Insights Hub</h2>
    <p className="mt-2 max-w-md">
      This page will consolidate all AI-driven recommendations, from crop health predictions to market timing advice, into a single, actionable dashboard.
    </p>
     <p className="text-sm mt-4">(Coming soon in a future release)</p>
  </div>
);
