import React, { useState, useMemo } from 'react';
import { Modal } from '../ui/Common';
import { Bug, Clock, Map } from 'lucide-react';
import { MOCK_PEST_LOCATIONS } from '../../constants';
import { PestLocationData } from '../../types';
import { AnimatePresence, motion } from 'framer-motion';

interface PestAlertHeatmapProps {
  isOpen: boolean;
  onClose: () => void;
}

const HeatmapLegend = () => (
  <div className="absolute bottom-4 left-4 bg-white/80 backdrop-blur-sm p-3 rounded-lg shadow-md border border-gray-200">
    <h4 className="font-bold text-xs mb-2 text-gray-700">Risk Level</h4>
    <div className="flex items-center gap-4 text-xs text-gray-600">
      <span>Low</span>
      <div className="w-24 h-2 rounded-full bg-gradient-to-r from-green-400 via-yellow-400 to-red-500"></div>
      <span>High</span>
    </div>
  </div>
);

// FIX: Define variants for framer-motion animations to fix prop type errors.
const pointVariants = {
  hidden: { scale: 0, opacity: 0 },
  visible: { scale: 1, opacity: 1 },
  exit: { scale: 0, opacity: 0 },
};

const HeatmapPoint: React.FC<{ point: PestLocationData, bounds: { minLat: number, maxLat: number, minLng: number, maxLng: number } }> = ({ point, bounds }) => {
  const { latitude, longitude, weight } = point;
  const { minLat, maxLat, minLng, maxLng } = bounds;

  const top = ((maxLat - latitude) / (maxLat - minLat)) * 100;
  const left = ((longitude - minLng) / (maxLng - minLng)) * 100;
  
  const size = 10 + weight * 5;
  const opacity = 0.4 + weight * 0.1;
  const blur = 5 + weight * 3;

  const colorStops = {
    1: 'rgba(52, 211, 153, 0.5)', // green
    2: 'rgba(163, 230, 53, 0.6)', // lime
    3: 'rgba(250, 204, 21, 0.7)',  // yellow
    4: 'rgba(251, 146, 60, 0.8)',  // orange
    5: 'rgba(239, 68, 68, 0.9)',   // red
  };
  
  const color = colorStops[Math.min(5, Math.max(1, Math.round(weight))) as keyof typeof colorStops];

  return (
    <motion.div
      variants={pointVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="absolute rounded-full"
      style={{
        top: `${top}%`,
        left: `${left}%`,
        width: `${size}px`,
        height: `${size}px`,
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
        transform: 'translate(-50%, -50%)',
        filter: `blur(${blur}px)`,
        opacity: opacity
      }}
    />
  );
};


export const PestAlertHeatmap: React.FC<PestAlertHeatmapProps> = ({ isOpen, onClose }) => {
  const [pestFilter, setPestFilter] = useState('all');
  const [timeFilter, setTimeFilter] = useState(7); // last 7 days

  const pestTypes = useMemo(() => ['all', ...Array.from(new Set(MOCK_PEST_LOCATIONS.map(p => p.pestType)))], []);

  const filteredData = useMemo(() => {
    const timeLimit = new Date();
    timeLimit.setDate(timeLimit.getDate() - timeFilter);
    
    return MOCK_PEST_LOCATIONS.filter(p => {
      const matchesPest = pestFilter === 'all' || p.pestType === pestFilter;
      const matchesTime = new Date(p.date) >= timeLimit;
      return matchesPest && matchesTime;
    });
  }, [pestFilter, timeFilter]);
  
  // Calculate map bounds based on filtered data
  const mapBounds = useMemo(() => {
    if (filteredData.length === 0) {
      // Default bounds for Kerala region if no data
      return { minLat: 8.5, maxLat: 12.5, minLng: 75, maxLng: 77.5 };
    }
    const lats = filteredData.map(p => p.latitude);
    const lngs = filteredData.map(p => p.longitude);
    const padding = 0.1; // Add some padding around the points
    return {
      minLat: Math.min(...lats) - padding,
      maxLat: Math.max(...lats) + padding,
      minLng: Math.min(...lngs) - padding,
      maxLng: Math.max(...lngs) + padding,
    };
  }, [filteredData]);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Community Pest Alert Heatmap">
      <div className="w-full h-[70vh] flex flex-col gap-4">
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-3 p-3 bg-gray-50 rounded-xl border border-gray-200">
          <div className="flex-1 flex items-center gap-2">
            <Bug size={16} className="text-gray-500" />
            <select 
              value={pestFilter} 
              onChange={e => setPestFilter(e.target.value)}
              className="w-full bg-transparent font-medium text-gray-700 focus:outline-none"
            >
              {pestTypes.map(pest => <option key={pest} value={pest}>{pest === 'all' ? 'All Pests' : pest}</option>)}
            </select>
          </div>
          <div className="w-full md:w-auto h-px md:h-auto md:w-px bg-gray-200"></div>
          <div className="flex-1 flex items-center gap-2">
            <Clock size={16} className="text-gray-500" />
            <select 
              value={timeFilter}
              onChange={e => setTimeFilter(Number(e.target.value))}
              className="w-full bg-transparent font-medium text-gray-700 focus:outline-none"
            >
              <option value={7}>Last 7 Days</option>
              <option value={30}>Last 30 Days</option>
              <option value={90}>Last 90 Days</option>
            </select>
          </div>
        </div>

        {/* Map Area */}
        <div className="flex-1 bg-blue-100 rounded-2xl relative overflow-hidden shadow-inner">
           {/* Pseudo-map background */}
           <div className="absolute inset-0 bg-gradient-to-br from-green-50 to-blue-100 opacity-80 z-0"></div>
           <Map size={200} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary/5 opacity-50" />
          
           <div className="absolute inset-0 z-10">
              <AnimatePresence>
                {filteredData.map(point => (
                  <HeatmapPoint key={`${point.latitude}-${point.longitude}-${point.date}`} point={point} bounds={mapBounds} />
                ))}
              </AnimatePresence>
           </div>
           {filteredData.length === 0 && (
             <div className="absolute inset-0 flex items-center justify-center z-20">
                <div className="text-center p-4 bg-white/70 backdrop-blur-sm rounded-lg">
                   <p className="font-semibold text-gray-700">No pest activity found</p>
                   <p className="text-sm text-gray-500">Try adjusting your filters.</p>
                </div>
             </div>
           )}

           <HeatmapLegend />
        </div>
      </div>
    </Modal>
  );
};