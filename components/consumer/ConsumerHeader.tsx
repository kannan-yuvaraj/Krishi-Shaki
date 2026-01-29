import React from 'react';
import { MapPin, Bell, ShoppingCart } from 'lucide-react';
import { ConsumerProfile } from '../../types';
import { motion } from 'framer-motion';

interface ConsumerHeaderProps {
  profile: ConsumerProfile;
  unreadCount: number;
  cartItemCount: number;
  onNotificationsClick: () => void;
  onCartClick: () => void;
}

export const ConsumerHeader: React.FC<ConsumerHeaderProps> = ({ profile, unreadCount, cartItemCount, onNotificationsClick, onCartClick }) => (
  <header className="sticky top-0 z-20 bg-white/80 backdrop-blur-md px-4 py-3 border-b border-gray-200 flex items-center justify-between">
    <div className="flex items-center gap-2">
      <span className="bg-fresh text-white p-2 rounded-lg font-bold text-lg leading-none">KS</span>
      <span className="text-xl font-bold text-primary">Krishi Sakhi</span>
    </div>
    <div className="flex items-center gap-2">
        <div className="flex items-center gap-1 text-sm text-primary font-semibold p-2 rounded-lg hover:bg-soft">
            <MapPin size={16} />
            <span>{profile.location}</span>
        </div>
        <button onClick={onNotificationsClick} className="relative p-2 rounded-full hover:bg-soft text-gray-600">
            <Bell size={22} />
            {unreadCount > 0 && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white"
                >
                    {unreadCount}
                </motion.div>
            )}
        </button>
        <button onClick={onCartClick} className="relative p-2 rounded-full hover:bg-soft text-gray-600">
            <ShoppingCart size={22} />
            {cartItemCount > 0 && (
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-white"
                >
                    {cartItemCount}
                </motion.div>
            )}
        </button>
    </div>
  </header>
);