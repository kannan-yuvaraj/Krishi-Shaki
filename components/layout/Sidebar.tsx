import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Store, Sprout, ClipboardList, BookOpen, User, LogOut, MessageSquare, BarChart } from 'lucide-react';
import { useLocalization } from '../../contexts/LocalizationContext';
import { HonorScore } from '../honor-score/HonorScore';

interface SidebarProps {
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ onLogout }) => {
  const { t } = useLocalization();

  const links = [
    { to: '/app/', icon: LayoutDashboard, label: t('dashboard') },
    { to: '/app/chat', icon: MessageSquare, label: t('chat') },
    { to: '/app/lands', icon: Sprout, label: t('lands') },
    { to: '/app/marketplace', icon: Store, label: t('market') },
    { to: '/app/activity', icon: ClipboardList, label: t('activity') },
    { to: '/app/market-insights', icon: BarChart, label: t('insights') },
    { to: '/app/schemes', icon: BookOpen, label: t('schemes') },
    { to: '/app/profile', icon: User, label: t('profile') },
  ];

  return (
    <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-green-100 shadow-soft z-40 hidden md:flex flex-col">
      <div className="p-6 border-b border-green-50 bg-soft/30 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-primary flex items-center gap-2">
            <span className="bg-fresh text-white p-1 rounded-lg">KS</span>
            Krishi Sakhi
          </h1>
          <p className="text-xs text-gray-500 mt-1 pl-1">AI Farming Assistant</p>
        </div>
        <HonorScore />
      </div>

      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.to === '/app/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                isActive
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 hover:bg-green-50 hover:text-primary'
              }`
            }
          >
            <link.icon size={20} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-green-50">
        <button 
          onClick={onLogout}
          className="flex items-center gap-3 px-4 py-3 w-full text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium"
        >
          <LogOut size={20} />
          {t('logout')}
        </button>
      </div>
    </aside>
  );
};

// Mobile Navigation
interface MobileNavProps {
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
}
export const MobileNav: React.FC<MobileNavProps> = ({ isOpen, onClose, onLogout }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 bg-black/50 md:hidden" onClick={onClose}>
      <div className="absolute left-0 top-0 h-full w-64 bg-white shadow-2xl" onClick={e => e.stopPropagation()}>
         <Sidebar onLogout={onLogout} />
      </div>
    </div>
  );
}