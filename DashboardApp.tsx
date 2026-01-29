import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { Sidebar, MobileNav } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { LandCard } from './components/dashboard/LandCard';
import { WeatherCard } from './components/dashboard/WeatherCard';
import { SoilHealthCard } from './components/dashboard/SoilHealthCard';
import { CropHealthScanner } from './components/features/CropHealthScanner';
import { Marketplace } from './components/features/Marketplace';
import { ChatAssistant } from './components/features/ChatAssistant';
import { ProfilePage } from './components/features/ProfilePage';
import { ActivityPage } from './components/features/ActivityPage';
import { MarketInsightsPage } from './components/features/MarketInsightsPage';
import { GovernmentSchemesPage } from './components/features/GovernmentSchemesPage';
import { LandManagementPage } from './components/features/LandManagementPage';
import { Card, Modal } from './components/ui/Common';
import { MOCK_FARMER, MOCK_LANDS, MOCK_ALERTS, MOCK_MARKET_DATA, MOCK_ACTIVITIES } from './constants';
import { AlertTriangle } from 'lucide-react';
import { FarmerProfile } from './types';
import { LocalizationProvider } from './contexts/LocalizationContext';
import { PestAlertHeatmap } from './components/features/PestAlertHeatmap';
import { UpcomingTasks } from './components/dashboard/UpcomingTasks';
import { AIInsightsDashboardCard } from './components/dashboard/AIInsightsDashboardCard';
import { MarketSnapshotCard } from './components/dashboard/MarketSnapshotCard';
import { HonorScoreProvider } from './contexts/HonorScoreContext';

const DashboardApp: React.FC = () => {
  const navigate = useNavigate();

  // Central state for the farmer profile
  const [farmer, setFarmer] = useState<FarmerProfile>(() => {
    try {
      const saved = localStorage.getItem('krishi_farmer');
      return saved ? JSON.parse(saved) : MOCK_FARMER;
    } catch {
      return MOCK_FARMER;
    }
  });

  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [isScanModalOpen, setScanModalOpen] = useState(false);
  const [selectedLandForScan, setSelectedLandForScan] = useState<string>('');
  const [isHeatmapOpen, setHeatmapOpen] = useState(false);
  const [activeLandId, setActiveLandId] = useState<string>(MOCK_LANDS[0]?.id || '');
  
  // Single handler to update farmer profile and persist it
  const handleProfileUpdate = (updated: FarmerProfile) => {
    setFarmer(updated);
    localStorage.setItem('krishi_farmer', JSON.stringify(updated));
  };

  const handleCheckHealth = (landId: string) => {
    setSelectedLandForScan(landId);
    setScanModalOpen(true);
  };

  const handleSellProduce = (landId: string) => {
    navigate('/app/marketplace');
  };
  
  const handleLogout = () => {
    // Clear all app-specific local storage
    localStorage.removeItem('krishi_farmer');
    localStorage.removeItem('krishi_consumer');
    localStorage.removeItem('krishi_chat_history');
    localStorage.removeItem('krishi_scan_history');
    localStorage.removeItem('krishi_activities');
    localStorage.removeItem('onboarding_data');
    localStorage.removeItem('krishi_honor_score_data');
    // Redirect to the landing page
    navigate('/');
  };
  
  const activeLand = MOCK_LANDS.find(l => l.id === activeLandId);

  // Dashboard Page Component
  const Dashboard = () => (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Welcome back, {farmer.name}!</h1>
        <p className="text-gray-500 mt-1">Here's your farm's overview for today.</p>
      </div>

      {MOCK_ALERTS.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4 flex items-start gap-3 shadow-sm mb-6">
           <div className="p-2 bg-yellow-100 rounded-full text-yellow-700 mt-0.5">
             <AlertTriangle size={20} />
           </div>
           <div>
             <h4 className="font-bold text-gray-800">Community Alert: {MOCK_ALERTS[0].pestName} Outbreak</h4>
             <p className="text-sm text-gray-600 mt-1">Reported by {MOCK_ALERTS[0].reportedCount} farmers within {MOCK_ALERTS[0].radiusKm}km radius. Check your {MOCK_ALERTS[0].affectedCrop} trees immediately.</p>
             <div className="mt-2 flex gap-2">
                <button className="text-xs font-bold text-primary hover:underline" onClick={() => setHeatmapOpen(true)}>
                  View Heatmap
                </button>
                <button className="text-xs font-bold text-gray-500 hover:text-gray-700">Dismiss</button>
             </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-4">
          <UpcomingTasks activities={MOCK_ACTIVITIES} />
          
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-gray-800">My Lands</h2>
              <button className="text-primary text-sm font-medium hover:underline" onClick={() => navigate('/app/lands')}>
                View All
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MOCK_LANDS.slice(0, 2).map(land => (
                <LandCard 
                  key={land.id} 
                  land={land} 
                  onCheckHealth={handleCheckHealth}
                  onSellProduce={handleSellProduce}
                />
              ))}
            </div>
          </div>
        </div>
        
        {/* Right Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <WeatherCard farmer={farmer} />
          <SoilHealthCard activeLand={activeLand} />
          <AIInsightsDashboardCard />
          <MarketSnapshotCard marketData={MOCK_MARKET_DATA} />
        </div>
      </div>
    </div>
  );

  return (
    <LocalizationProvider initialProfile={farmer} onProfileUpdate={handleProfileUpdate}>
      <HonorScoreProvider>
        <div className="flex h-screen bg-bg font-sans text-dark">
          <Sidebar onLogout={handleLogout} />
          <MobileNav isOpen={isMobileNavOpen} onClose={() => setMobileNavOpen(false)} onLogout={handleLogout} />
          
          <main className="flex-1 flex flex-col md:ml-64 h-full overflow-hidden">
            <Header 
              farmer={farmer} 
              onMenuClick={() => setMobileNavOpen(true)}
              lands={MOCK_LANDS}
              activeLandId={activeLandId}
              onLandChange={setActiveLandId}
            />
            
            <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-24">
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/marketplace" element={<Marketplace lands={MOCK_LANDS} />} />
                <Route path="/market-insights" element={<MarketInsightsPage />} />
                <Route path="/chat" element={<ChatAssistant lands={MOCK_LANDS} marketData={MOCK_MARKET_DATA} />} />
                <Route path="/activity" element={<ActivityPage />} />
                <Route path="/schemes" element={<GovernmentSchemesPage />} />
                <Route path="/lands" element={<LandManagementPage />} />
                <Route path="/profile" element={<ProfilePage profile={farmer} onUpdate={handleProfileUpdate} lands={MOCK_LANDS} />} />
                <Route path="*" element={<Navigate to="/app" />} />
              </Routes>
            </div>
          </main>

          <Modal 
            isOpen={isScanModalOpen} 
            onClose={() => setScanModalOpen(false)} 
            title="Crop Health Check"
          >
            <CropHealthScanner 
              onClose={() => setScanModalOpen(false)} 
              landName={MOCK_LANDS.find(l => l.id === selectedLandForScan)?.name || 'Unknown Land'}
              landId={selectedLandForScan}
            />
          </Modal>

          <PestAlertHeatmap
            isOpen={isHeatmapOpen}
            onClose={() => setHeatmapOpen(false)}
          />
        </div>
      </HonorScoreProvider>
    </LocalizationProvider>
  );
};

export default DashboardApp;
