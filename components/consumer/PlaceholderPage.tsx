import React from 'react';
import { LucideProps } from 'lucide-react';

interface PlaceholderPageProps {
  title: string;
  icon: React.ComponentType<LucideProps>;
}

export const PlaceholderPage: React.FC<PlaceholderPageProps> = ({ title, icon: Icon }) => {
  return (
    <div className="flex flex-col items-center justify-center h-[calc(100vh-12rem)] text-center text-gray-400 p-4">
      <Icon size={48} className="mb-4 text-gray-300" />
      <h1 className="text-2xl font-bold text-gray-500">{title}</h1>
      <p className="mt-2 text-sm">This feature is coming soon.</p>
    </div>
  );
};