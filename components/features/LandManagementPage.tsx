import React, { useState, useMemo } from 'react';
import { Card, Button, Input, Modal, Badge } from '../ui/Common';
import { Land } from '../../types';
import { MOCK_LANDS } from '../../constants';
import { 
  MapPin, Sprout, Droplets, Thermometer, Wind, Sunrise, Sunset, PlusCircle, Edit, Save, X, 
  Trash2, AlertTriangle, MessageSquare, BrainCircuit, BarChart, Sun, CloudRain, Map as MapIcon 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useHonorScore } from '../../contexts/HonorScoreContext';

// --- Reusable Components for this Page ---

// 1. Weather Widget with API placeholder
const WeatherWidget: React.FC<{ location: Land['gps'] }> = ({ location }) => {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    setLoading(true);
    // --- WEATHER API INTEGRATION POINT ---
    // In a real app, you would fetch from a weather API like OpenWeatherMap
    // const API_KEY = 'YOUR_API_KEY';
    // fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${location.lat}&lon=${location.lon}&appid=${API_KEY}&units=metric`)
    //   .then(res => res.json())
    //   .then(data => setWeather(data));
    
    // Using mock data for now
    setTimeout(() => {
      setWeather({
        temp: 32,
        condition: 'Partly Cloudy',
        precipitation: '15%',
        humidity: '68%',
        wind: '12 km/h',
        alert: null, // or e.g. "Heavy rain expected"
      });
      setLoading(false);
    }, 1000);
  }, [location]);

  if (loading) {
    return <Card className="p-4 text-center text-gray-500">Loading weather...</Card>;
  }

  const getWeatherIcon = (condition: string) => {
    if (condition.includes('Cloudy')) return <Sprout size={28} className="text-gray-500" />;
    if (condition.includes('Rain')) return <CloudRain size={28} className="text-blue-500" />;
    return <Sun size={28} className="text-yellow-500" />;
  };

  return (
    <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-100">
      <div className="flex justify-between items-start">
        <div>
          <h4 className="font-bold text-gray-800">Current Weather</h4>
          <p className="text-xs text-gray-500">{`Lat: ${location.lat.toFixed(2)}, Lon: ${location.lon.toFixed(2)}`}</p>
        </div>
        {getWeatherIcon(weather.condition)}
      </div>
      <div className="flex items-end justify-between mt-2">
        <span className="text-5xl font-bold text-primary">{weather.temp}°C</span>
        <span className="font-semibold text-gray-700">{weather.condition}</span>
      </div>
      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mt-4 text-sm">
        <div className="flex items-center gap-2"><CloudRain size={16} className="text-blue-400"/>Precipitation: <strong>{weather.precipitation}</strong></div>
        <div className="flex items-center gap-2"><Droplets size={16} className="text-sky-400"/>Humidity: <strong>{weather.humidity}</strong></div>
        <div className="flex items-center gap-2"><Wind size={16} className="text-gray-400"/>Wind: <strong>{weather.wind}</strong></div>
      </div>
      {weather.alert && (
        <div className="mt-4 p-2 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-lg flex items-center gap-2">
          <AlertTriangle size={14} /> {weather.alert}
        </div>
      )}
    </Card>
  );
};

// 2. AI Insights Panel
const AIInsights: React.FC<{ land: Land }> = ({ land }) => {
  // Mock insights based on land data
  const insights = [
    { text: `Crop Suitability for ${land.crop}: 8/10`, icon: <BarChart/>, color: 'text-green-500' },
    { text: `Irrigation advised in 2 days due to low moisture.`, icon: <Droplets/>, color: 'text-blue-500' },
    { text: `High risk of Leaf Miner pest detected in community.`, icon: <AlertTriangle/>, color: 'text-yellow-500' },
    { text: `Apply nitrogen-rich fertilizer for better growth.`, icon: <Sprout/>, color: 'text-orange-500' },
  ];

  return (
    <Card>
       <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-3">
         <BrainCircuit size={18} className="text-ai" /> AI-Driven Agronomic Insights
       </h4>
       <ul className="space-y-3">
         {insights.map((insight, i) => (
           <li key={i} className="flex items-start gap-3 text-sm text-gray-700">
             <div className={`mt-0.5 ${insight.color}`}>{insight.icon}</div>
             <span>{insight.text}</span>
           </li>
         ))}
       </ul>
    </Card>
  );
};


// 3. Tile-Based Area Selector for Modal
const TileAreaSelector: React.FC<{ onAreaChange: (areaSqFt: number) => void }> = ({ onAreaChange }) => {
  const TILE_AREA_SQFT = 100;
  const [gridSize, setGridSize] = useState(4);
  const [selectedTiles, setSelectedTiles] = useState<Set<number>>(new Set());

  // --- TILE GRID CALCULATION LOGIC ---
  const handleTileClick = (index: number) => {
    const newSelection = new Set(selectedTiles);
    if (newSelection.has(index)) {
      newSelection.delete(index);
    } else {
      newSelection.add(index);
    }
    setSelectedTiles(newSelection);
    onAreaChange(newSelection.size * TILE_AREA_SQFT);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <label className="text-sm font-medium text-gray-700">Select Land Area (1 tile = 100 sq ft)</label>
        <div className="flex items-center gap-2">
           <span className="text-xs">Grid Size:</span>
           <select value={gridSize} onChange={e => { setGridSize(Number(e.target.value)); setSelectedTiles(new Set()); onAreaChange(0); }} className="text-xs p-1 rounded-md border border-gray-300">
             <option value={4}>4x4</option>
             <option value={6}>6x6</option>
             <option value={8}>8x8</option>
           </select>
        </div>
      </div>
      <div className={`grid gap-1.5 p-2 bg-gray-100 rounded-lg border`} style={{gridTemplateColumns: `repeat(${gridSize}, 1fr)`}}>
         {Array.from({ length: gridSize * gridSize }).map((_, i) => (
           <div 
             key={i}
             onClick={() => handleTileClick(i)}
             className={`aspect-square rounded-sm cursor-pointer transition-colors ${selectedTiles.has(i) ? 'bg-primary' : 'bg-white hover:bg-soft'}`}
           ></div>
         ))}
      </div>
      <div className="mt-2 text-center font-semibold text-primary">
         Total Area: {(selectedTiles.size * TILE_AREA_SQFT).toLocaleString()} sq ft ({((selectedTiles.size * TILE_AREA_SQFT) / 43560).toFixed(3)} acres)
      </div>
    </div>
  );
};

// 4. Add/Edit Land Modal
const AddEditLandModal: React.FC<{ isOpen: boolean; onClose: () => void; onSave: (land: Land) => void; landToEdit?: Land | null }> = ({ isOpen, onClose, onSave, landToEdit }) => {
    const [step, setStep] = useState(1);
    const [landData, setLandData] = useState<Partial<Land>>({});

    React.useEffect(() => {
        if (isOpen) {
            setLandData(landToEdit || { status: 'active', terrain: 'flat', irrigation: 'Rainfed' });
            setStep(1);
        }
    }, [isOpen, landToEdit]);
    
    const handleChange = (field: keyof Land, value: any) => {
        setLandData(prev => ({...prev, [field]: value}));
    };

    const handleSave = () => {
        // Here you would do validation before saving
        onSave(landData as Land);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={landToEdit ? "Edit Land Parcel" : "Add New Land"}>
            <div className="space-y-4">
                {/* Basic Details */}
                <Input label="Land Name" placeholder="e.g. West Field" value={landData.name || ''} onChange={e => handleChange('name', e.target.value)} />
                <div className="grid grid-cols-2 gap-4">
                    <Input label="Crop Type" placeholder="e.g. Paddy" value={landData.crop || ''} onChange={e => handleChange('crop', e.target.value)} />
                    <Input label="Soil Type" placeholder="e.g. Alluvial" value={landData.soilType || ''} onChange={e => handleChange('soilType', e.target.value)} />
                </div>

                {/* Area Selector */}
                <TileAreaSelector onAreaChange={(areaSqFt) => handleChange('sizeAcres', Number((areaSqFt / 43560).toFixed(3)))} />

                {/* Soil & Environmental Data */}
                <div className="pt-4 border-t">
                    <h4 className="font-semibold mb-2">Soil & Environmental Data</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Soil pH" type="number" step="0.1" value={landData.soilPH || ''} onChange={e => handleChange('soilPH', parseFloat(e.target.value))} />
                        <div>
                           <label className="text-sm font-medium text-gray-700 block mb-1">Soil Moisture</label>
                           <input type="range" min="0" max="100" value={landData.soilMoisture || 50} onChange={e => handleChange('soilMoisture', parseInt(e.target.value, 10))} className="w-full" />
                           <span className="text-xs text-center block">{landData.soilMoisture || 50}%</span>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button onClick={handleSave}><Save size={16} /> Save Parcel</Button>
                </div>
            </div>
        </Modal>
    );
};


// --- Main Page Component ---
// FIX: Define variants for framer-motion animations to fix prop type errors.
const landDetailVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
};

export const LandManagementPage: React.FC = () => {
  const [lands, setLands] = useState<Land[]>(MOCK_LANDS);
  const [selectedLand, setSelectedLand] = useState<Land | null>(lands[0] || null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { logActivity } = useHonorScore();
  
  const handleSelectLand = (land: Land) => {
    setSelectedLand(land);
  };

  const handleSaveLand = (newLandData: Land) => {
    if(newLandData.id) {
        // Edit existing
        setLands(lands.map(l => l.id === newLandData.id ? newLandData : l));
        setSelectedLand(newLandData);
    } else {
        // Add new
        const newLand = { ...newLandData, id: `L-${Date.now()}` };
        setLands([...lands, newLand]);
        setSelectedLand(newLand);
    }
    logActivity('UPDATE_LAND', 'Updated land details');
    setIsModalOpen(false);
  };
  
  const LandListItem: React.FC<{ land: Land; isSelected: boolean; onClick: () => void; }> = ({ land, isSelected, onClick }) => (
    <div
      onClick={onClick}
      className={`p-4 rounded-xl border-l-4 cursor-pointer transition-all ${
        isSelected
          ? 'bg-primary/10 border-primary shadow-md'
          : 'bg-white border-transparent hover:bg-gray-50 hover:border-fresh'
      }`}
    >
      <div className="flex justify-between items-start">
        <h3 className="font-bold text-gray-800">{land.name}</h3>
        <Badge variant={land.status === 'active' ? 'success' : 'neutral'}>{land.status}</Badge>
      </div>
      <div className="text-sm text-gray-500 mt-2 space-y-1">
        <p className="flex items-center gap-2"><Sprout size={14} /> {land.crop}</p>
        <p className="flex items-center gap-2"><MapPin size={14} /> {land.sizeAcres} acres</p>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Left Column: Land List */}
      <div className="lg:col-span-1 flex flex-col gap-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">My Land Parcels ({lands.length})</h2>
          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <PlusCircle size={16} /> Add New
          </Button>
        </div>
        <div className="space-y-3 overflow-y-auto pr-2 flex-1">
          {lands.map(land => (
            <LandListItem 
              key={land.id} 
              land={land} 
              isSelected={selectedLand?.id === land.id}
              onClick={() => handleSelectLand(land)}
            />
          ))}
        </div>
      </div>

      {/* Right Column: Details View */}
      <div className="lg:col-span-2 overflow-y-auto pr-2">
        <AnimatePresence mode="wait">
        {selectedLand ? (
          <motion.div 
            key={selectedLand.id}
            variants={landDetailVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="space-y-6"
          >
            <div className="flex justify-between items-center">
              <h1 className="text-3xl font-bold text-primary">{selectedLand.name}</h1>
              <Button variant="outline" onClick={() => setIsModalOpen(true)}>
                <Edit size={16} /> Edit Details
              </Button>
            </div>
            
            {/* Main Details Card */}
            <Card className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div><p className="text-sm text-gray-500">Crop</p><p className="font-semibold">{selectedLand.crop}</p></div>
              <div><p className="text-sm text-gray-500">Size</p><p className="font-semibold">{selectedLand.sizeAcres} acres</p></div>
              <div><p className="text-sm text-gray-500">Soil Type</p><p className="font-semibold">{selectedLand.soilType}</p></div>
              <div><p className="text-sm text-gray-500">Irrigation</p><p className="font-semibold">{selectedLand.irrigation}</p></div>
            </Card>

            {/* Weather Widget */}
            <WeatherWidget location={selectedLand.gps} />

            {/* Map and Soil Data */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                    <h4 className="font-bold text-gray-800 flex items-center gap-2 mb-3"><MapIcon size={18} className="text-primary"/> GPS Location</h4>
                    <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center text-gray-400 text-sm">
                        Map Placeholder
                    </div>
                    <p className="text-xs text-center mt-2">{`Lat: ${selectedLand.gps.lat}, Lon: ${selectedLand.gps.lon}`}</p>
                </Card>
                <Card>
                    <h4 className="font-bold text-gray-800 mb-3">Soil & Environment</h4>
                    <ul className="space-y-3 text-sm">
                        <li className="flex justify-between"><span>Soil pH:</span><strong className="font-semibold">{selectedLand.soilPH}</strong></li>
                        <li className="flex justify-between"><span>Soil Moisture:</span><strong className="font-semibold">{selectedLand.soilMoisture}%</strong></li>
                        <li className="flex justify-between"><span>Terrain:</span><strong className="font-semibold capitalize">{selectedLand.terrain}</strong></li>
                    </ul>
                </Card>
            </div>
            
            {/* AI Insights */}
            <AIInsights land={selectedLand} />

          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-center bg-gray-50 rounded-2xl">
            <h3 className="text-xl font-bold text-gray-700">Select a Land Parcel</h3>
            <p className="text-gray-500 mt-2">Choose a parcel from the left to view its details, or add a new one.</p>
            <Button className="mt-6" onClick={() => setIsModalOpen(true)}>
              <PlusCircle size={18} /> Add Your First Land
            </Button>
          </div>
        )}
        </AnimatePresence>
      </div>

      <AddEditLandModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSave={handleSaveLand}
        landToEdit={selectedLand}
      />
    </div>
  );
};