import React from 'react';
import { Card, Button } from '../ui/Common';
import { ConsumerProfile } from '../../types';
import { User, MapPin, CreditCard, Heart, LogOut, ChevronRight } from 'lucide-react';

interface ConsumerProfilePageProps {
  profile: ConsumerProfile;
  onLogout: () => void;
}

const ProfileTile: React.FC<{ icon: React.ReactElement, title: string, onClick?: () => void }> = ({ icon, title, onClick }) => (
    <button onClick={onClick} className="w-full flex items-center justify-between text-left p-4 bg-white rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors">
        <div className="flex items-center gap-4">
            <div className="p-2 bg-soft rounded-lg text-primary">{icon}</div>
            <span className="font-semibold text-gray-800">{title}</span>
        </div>
        <ChevronRight size={20} className="text-gray-400" />
    </button>
);


export const ConsumerProfilePage: React.FC<ConsumerProfilePageProps> = ({ profile, onLogout }) => {
  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-soft text-primary rounded-full flex items-center justify-center text-4xl font-bold mb-3 border-4 border-white shadow-md">
          {profile.name.charAt(0)}
        </div>
        <h1 className="text-2xl font-bold text-gray-800">{profile.name}</h1>
        <p className="text-sm text-gray-500">Consumer</p>
      </div>

      <div className="space-y-3">
          <ProfileTile icon={<User size={20} />} title="Account Information" />
          <ProfileTile icon={<MapPin size={20} />} title="My Addresses" />
          <ProfileTile icon={<CreditCard size={20} />} title="Payment Methods" />
          <ProfileTile icon={<Heart size={20} />} title="My Preferences" />
      </div>

      <Button onClick={onLogout} variant="danger" className="w-full">
        <LogOut size={18} /> Logout
      </Button>
    </div>
  );
};