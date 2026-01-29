import React, { useState } from 'react';
import { FarmerProfile, Land } from '../../types';
import { Card, Button, Input } from '../ui/Common';
import { User, MapPin, Award, Save, Check, ShieldCheck, Phone, Mail, Layers, Maximize, Sprout as SproutIcon } from 'lucide-react';
import { useLocalization } from '../../contexts/LocalizationContext';

interface ProfilePageProps {
  profile: FarmerProfile;
  onUpdate: (profile: FarmerProfile) => void;
  lands: Land[];
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ profile, onUpdate, lands }) => {
  const { t } = useLocalization();
  const [formData, setFormData] = useState<FarmerProfile>(profile);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  const handleChange = (field: keyof FarmerProfile, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onUpdate(formData);
      setIsSaving(false);
      setSuccessMsg(t('profileUpdated'));
      setTimeout(() => setSuccessMsg(''), 3000);
    }, 800);
  };

  // Calculate summary data
  const totalLands = lands.length;
  const totalArea = lands.reduce((sum, land) => sum + land.sizeAcres, 0).toFixed(1);
  const activeCrops = new Set(lands.filter(l => l.status === 'active').map(land => land.crop)).size;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Profile Summary Card */}
        <Card className="w-full md:w-1/3 flex flex-col items-center text-center p-6 border-t-4 border-t-primary">
          <div className="w-24 h-24 bg-soft text-primary rounded-full flex items-center justify-center text-3xl font-bold mb-4 border-4 border-white shadow-lg">
            {formData.name.charAt(0)}
          </div>
          <h2 className="text-xl font-bold text-gray-800">{formData.name}</h2>
          <div className="flex items-center justify-center gap-1 text-gray-500 text-sm mt-1 mb-4">
             <MapPin size={14} /> {formData.location}
          </div>
          
          <div className="w-full grid grid-cols-2 gap-2 mt-2">
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <span className="text-xs text-gray-400 block uppercase mb-1">{t('trustScore')}</span>
                <span className="text-xl font-bold text-primary flex items-center justify-center gap-1">
                   {formData.trustScore} <ShieldCheck size={16} />
                </span>
             </div>
             <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                <span className="text-xs text-gray-400 block uppercase mb-1">{t('experience')}</span>
                <span className="text-xl font-bold text-gray-800">{formData.experienceYears} <span className="text-xs font-normal">Yrs</span></span>
             </div>
          </div>

          <div className="w-full bg-gray-50 p-2 rounded-lg text-center mt-4 border border-gray-200">
            <span className="text-xs text-gray-400 font-semibold">FARMER ID</span>
            <p className="font-mono text-sm font-semibold text-primary">{profile.id}</p>
          </div>
        </Card>

        {/* Edit Form */}
        <Card className="w-full md:w-2/3">
           <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                 <User size={20} className="text-primary" /> {t('editProfile')}
              </h3>
              {successMsg && (
                 <span className="text-sm text-green-600 font-medium flex items-center gap-1 animate-in fade-in">
                    <Check size={16} /> {successMsg}
                 </span>
              )}
           </div>

           <div className="space-y-5">
              <Input 
                 label={t('fullName')} 
                 value={formData.name}
                 onChange={(e) => handleChange('name', e.target.value)}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                 <Input 
                   label="Phone Number" 
                   type="tel"
                   value={formData.phone || ''}
                   onChange={(e) => handleChange('phone', e.target.value)}
                 />
                 <Input 
                   label="Email Address" 
                   type="email"
                   value={formData.email || ''}
                   onChange={(e) => handleChange('email', e.target.value)}
                 />
              </div>
              
              <Input 
                 label={t('location')} 
                 value={formData.location}
                 onChange={(e) => handleChange('location', e.target.value)}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                 <Input 
                    label={t('experience')} 
                    type="number"
                    value={formData.experienceYears}
                    onChange={(e) => handleChange('experienceYears', Number(e.target.value))}
                 />
                 
                 <div className="flex flex-col gap-1.5 w-full">
                    <label className="text-sm font-medium text-gray-700">{t('preferredLanguage')}</label>
                    <select 
                       className="px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-fresh/50 bg-white w-full"
                       value={formData.language}
                       onChange={(e) => handleChange('language', e.target.value as any)}
                    >
                       <option value="en">English</option>
                       <option value="ml">Malayalam (മലയാളം)</option>
                       <option value="hi">Hindi (हिंदी)</option>
                       <option value="bn">Bengali (বাংলা)</option>
                       <option value="ta">Tamil (தமிழ்)</option>
                       <option value="te">Telugu (తెలుగు)</option>
                    </select>
                 </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                 <Button onClick={handleSave} disabled={isSaving} className="w-full md:w-auto">
                    {isSaving ? t('saving') : <><Save size={18} /> {t('saveChanges')}</>}
                 </Button>
              </div>
           </div>
        </Card>
      </div>

      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="flex items-center gap-4 p-4">
          <div className="p-3 bg-soft rounded-full"><Layers size={24} className="text-primary"/></div>
          <div>
            <p className="font-bold text-2xl text-gray-800">{totalLands}</p>
            <p className="text-sm text-gray-500">Total Lands</p>
          </div>
        </Card>
         <Card className="flex items-center gap-4 p-4">
          <div className="p-3 bg-soft rounded-full"><Maximize size={24} className="text-primary"/></div>
          <div>
            <p className="font-bold text-2xl text-gray-800">{totalArea} <span className="text-base font-normal">acres</span></p>
            <p className="text-sm text-gray-500">Total Area</p>
          </div>
        </Card>
         <Card className="flex items-center gap-4 p-4">
          <div className="p-3 bg-soft rounded-full"><SproutIcon size={24} className="text-primary"/></div>
          <div>
            <p className="font-bold text-2xl text-gray-800">{activeCrops}</p>
            <p className="text-sm text-gray-500">Active Crops</p>
          </div>
        </Card>
      </div>
      
      <Card>
         <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Award size={20} className="text-alert" /> {t('certifications')}
         </h3>
         <div className="flex flex-wrap gap-3">
            <div className="px-4 py-2 bg-green-50 border border-green-100 rounded-lg flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-green-200 flex items-center justify-center text-green-800 font-bold text-xs">GOI</div>
               <div>
                  <div className="text-sm font-bold text-gray-800">Kisan ID</div>
                  <div className="text-xs text-gray-500">Verified • Expires 2025</div>
               </div>
            </div>
             <div className="px-4 py-2 bg-blue-50 border border-blue-100 rounded-lg flex items-center gap-3">
               <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center text-blue-800 font-bold text-xs">KS</div>
               <div>
                  <div className="text-sm font-bold text-gray-800">Soil Health Card</div>
                  <div className="text-xs text-gray-500">Updated 2 months ago</div>
               </div>
            </div>
         </div>
      </Card>
    </div>
  );
};