import React, { useState, useEffect } from 'react';
import { Land } from '../../types';
import { Card, Button, Badge } from '../ui/Common';
import { Camera, IndianRupee, MapPin, Droplets, Sprout } from 'lucide-react';

interface LandCardProps {
  land: Land;
  onCheckHealth: (id: string) => void;
  onSellProduce: (id: string) => void;
}

export const LandCard: React.FC<LandCardProps> = ({ land, onCheckHealth, onSellProduce }) => {
  const [freshness, setFreshness] = useState<{ percent: number, isExpired: boolean }>({ percent: 0, isExpired: true });

  useEffect(() => {
      const harvest = new Date(land.harvestDate);
      const endDate = new Date(harvest);
      endDate.setDate(harvest.getDate() + land.freshnessWindowDays);
      
      const updateFreshness = () => {
          const today = new Date();
          const totalDuration = endDate.getTime() - harvest.getTime();
          const elapsedDuration = today.getTime() - harvest.getTime();

          if (elapsedDuration >= totalDuration || totalDuration <= 0) {
              setFreshness({ percent: 0, isExpired: true });
          } else if (elapsedDuration <= 0) {
              setFreshness({ percent: 100, isExpired: false });
          } else {
              const percent = Math.round((1 - (elapsedDuration / totalDuration)) * 100);
              setFreshness({ percent, isExpired: false });
          }
      };

      updateFreshness();
      const interval = setInterval(updateFreshness, 60000); 
      return () => clearInterval(interval);
  }, [land.harvestDate, land.freshnessWindowDays]);

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-all border-l-4 border-l-fresh relative overflow-hidden group">
      {land.pestAlertLevel !== 'none' && (
        <div className={`absolute top-0 right-0 px-3 py-1 text-xs font-bold text-white rounded-bl-xl ${
          land.pestAlertLevel === 'high' ? 'bg-red-500' : 'bg-yellow-500'
        }`}>
          {land.pestAlertLevel === 'high' ? '⚠️ High Risk' : '⚠️ Alert'}
        </div>
      )}

      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">{land.name}</h3>
          <div className="flex items-center gap-1 text-gray-500 text-xs mt-1">
             <MapPin size={12} />
             {land.location}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
             <div className="flex flex-col items-end">
                <span className="text-2xl font-bold text-primary">{land.healthScore}<span className="text-sm text-gray-400 font-normal">/100</span></span>
                <span className="text-xs text-green-600 font-medium -mt-1">Health Score</span>
             </div>
             {freshness.isExpired ? (
                <Badge variant="danger">Expired</Badge>
             ) : (
                <Badge variant="success">{freshness.percent}% Fresh</Badge>
             )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-soft/50 p-2 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-gray-500 mb-1"><Sprout size={12} /> Crop</div>
          <div className="font-semibold text-sm">{land.crop}</div>
        </div>
        <div className="bg-soft/50 p-2 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-gray-500 mb-1"><MapPin size={12} /> Size</div>
          <div className="font-semibold text-sm">{land.sizeAcres} Acres</div>
        </div>
        <div className="bg-soft/50 p-2 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-gray-500 mb-1"><Droplets size={12} /> Irrigation</div>
          <div className="font-semibold text-sm">{land.irrigation}</div>
        </div>
         <div className="bg-soft/50 p-2 rounded-lg">
          <div className="flex items-center gap-1 text-xs text-gray-500 mb-1">📅 Last Scan</div>
          <div className="font-semibold text-sm">{land.lastScanDate}</div>
        </div>
      </div>

      <div className="mt-auto flex gap-2">
        <Button 
          variant="outline" 
          size="sm" 
          className="flex-1 text-xs" 
          onClick={() => onCheckHealth(land.id)}
        >
          <Camera size={14} className="mr-1" /> Check Health
        </Button>
        <Button 
          variant="primary" 
          size="sm" 
          className="flex-1 text-xs bg-fresh hover:bg-green-600 border-transparent"
          onClick={() => onSellProduce(land.id)}
        >
          <IndianRupee size={14} className="mr-1" /> Sell Produce
        </Button>
      </div>
    </Card>
  );
};