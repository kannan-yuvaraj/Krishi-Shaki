import React, { createContext, useState, useContext, ReactNode, useCallback } from 'react';
import { TRANSLATIONS } from '../constants';
import { FarmerProfile } from '../types';

export type LanguageCode = 'en' | 'ml' | 'hi' | 'bn' | 'ta' | 'te';

interface LocalizationContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string) => string;
}

const LocalizationContext = createContext<LocalizationContextType | undefined>(undefined);

export const LocalizationProvider: React.FC<{ children: ReactNode; initialProfile: FarmerProfile, onProfileUpdate: (profile: FarmerProfile) => void }> = ({ children, initialProfile, onProfileUpdate }) => {
  // The language state is derived from the profile but managed internally by the provider
  const [language, setLanguageState] = useState<LanguageCode>(initialProfile.language);

  // When the profile from App.tsx changes, we sync our internal language state
  React.useEffect(() => {
    setLanguageState(initialProfile.language);
  }, [initialProfile.language]);

  const setLanguage = (newLang: LanguageCode) => {
    // Update the local state
    setLanguageState(newLang);
    // And call the handler to update the global farmer profile in App.tsx
    onProfileUpdate({ ...initialProfile, language: newLang });
  };
  
  const t = useCallback((key: string): string => {
    return TRANSLATIONS[key]?.[language] || TRANSLATIONS[key]?.['en'] || key;
  }, [language]);

  return (
    <LocalizationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LocalizationContext.Provider>
  );
};

export const useLocalization = (): LocalizationContextType => {
  const context = useContext(LocalizationContext);
  if (!context) {
    throw new Error('useLocalization must be used within a LocalizationProvider');
  }
  return context;
};