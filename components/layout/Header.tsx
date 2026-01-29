import React, { useState, useEffect, useRef } from 'react';
import { Menu, Globe, Mic, ChevronDown, Check, Settings, MapPin } from 'lucide-react';
import { FarmerProfile, Land } from '../../types';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocalization, LanguageCode } from '../../contexts/LocalizationContext';

interface HeaderProps {
  farmer: FarmerProfile;
  onMenuClick: () => void;
  lands: Land[];
  activeLandId: string;
  onLandChange: (landId: string) => void;
}

const languages: { code: LanguageCode; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'ml', label: 'മലയാളം' },
    { code: 'hi', label: 'हिंदी' },
    { code: 'bn', label: 'বাংলা' },
    { code: 'ta', label: 'தமிழ்' },
    { code: 'te', label: 'తెలుగు' },
];

// FIX: Define variants for framer-motion animations to fix prop type errors.
const dropdownVariants = {
  hidden: { opacity: 0, y: -10, scale: 0.95 },
  visible: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -10, scale: 0.95 },
};

export const Header: React.FC<HeaderProps> = ({ farmer, onMenuClick, lands, activeLandId, onLandChange }) => {
  const { language, setLanguage, t } = useLocalization();
  const [isLangDropdownOpen, setLangDropdownOpen] = useState(false);
  const [isLandDropdownOpen, setLandDropdownOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement>(null);
  const landDropdownRef = useRef<HTMLDivElement>(null);

  const activeLand = lands.find(l => l.id === activeLandId);

  const getLanguageLabel = (langCode: LanguageCode) => {
    return languages.find(l => l.code === langCode)?.label || 'English';
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(event.target as Node)) {
        setLangDropdownOpen(false);
      }
      if (landDropdownRef.current && !landDropdownRef.current.contains(event.target as Node)) {
        setLandDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-green-100 px-6 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3 md:hidden">
        <button onClick={onMenuClick} className="p-2 hover:bg-gray-100 rounded-lg">
          <Menu size={24} className="text-primary" />
        </button>
        <span className="font-bold text-lg text-primary">Krishi Sakhi</span>
      </div>
      
      <div className="hidden md:flex items-center gap-4">
        <div>
          <p className="text-sm text-gray-500">{t('welcome')},</p>
          <h2 className="text-lg font-bold text-gray-800">{farmer.name}</h2>
        </div>
        {/* Land Selector Dropdown */}
        <div className="relative" ref={landDropdownRef}>
            <button
                onClick={() => setLandDropdownOpen(!isLandDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
            >
                <MapPin size={16} className="text-primary" />
                <span className="font-semibold text-sm">{activeLand ? activeLand.name : 'Select Land'}</span>
                <ChevronDown size={16} className={`transition-transform duration-200 ${isLandDropdownOpen ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {isLandDropdownOpen && (
                    <motion.div
                        variants={dropdownVariants}
                        initial="hidden"
                        animate="visible"
                        exit="exit"
                        transition={{ duration: 0.15 }}
                        className="absolute top-full left-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden"
                    >
                        <ul className="py-1">
                            {lands.map(land => (
                                <li key={land.id}>
                                    <button
                                        onClick={() => { onLandChange(land.id); setLandDropdownOpen(false); }}
                                        className={`w-full text-left flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                                            activeLandId === land.id
                                                ? 'bg-soft text-primary font-semibold'
                                                : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                    >
                                        {land.name}
                                        {activeLandId === land.id && <Check size={16} />}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button 
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          title="Start Voice Assistant"
        >
          <Mic size={20} className="text-gray-600" />
        </button>
        
        <div className="relative" ref={langDropdownRef}>
          <button 
            onClick={() => setLangDropdownOpen(!isLangDropdownOpen)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-soft text-primary font-medium text-sm hover:bg-green-100 transition-colors"
            title="Change Language"
          >
            <Globe size={16} />
            <span>{getLanguageLabel(language)}</span>
            <ChevronDown size={16} className={`transition-transform duration-200 ${isLangDropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {isLangDropdownOpen && (
              <motion.div
                variants={dropdownVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
                transition={{ duration: 0.15 }}
                className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden"
              >
                <ul className="py-1">
                  {languages.map(lang => (
                    <li key={lang.code}>
                      <button
                        onClick={() => {
                          setLanguage(lang.code);
                          setLangDropdownOpen(false);
                        }}
                        className={`w-full text-left flex items-center justify-between px-4 py-2 text-sm transition-colors ${
                          language === lang.code
                            ? 'bg-soft text-primary font-semibold'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {lang.label}
                        {language === lang.code && <Check size={16} />}
                      </button>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        
        <button className="p-2 rounded-full hover:bg-gray-100 transition-colors" title="Settings">
            <Settings size={20} className="text-gray-600" />
        </button>

        <div className="flex items-center gap-3 pl-2 border-l border-gray-200">
           <div className="w-9 h-9 bg-primary text-white rounded-full flex items-center justify-center font-bold text-sm shadow-md">
             {farmer.name.charAt(0)}
           </div>
           <div className="hidden md:block">
             <div className="flex items-center gap-1">
               <span className="text-xs font-semibold text-primary bg-green-100 px-1.5 py-0.5 rounded">Verified</span>
             </div>
           </div>
        </div>
      </div>
    </header>
  );
};