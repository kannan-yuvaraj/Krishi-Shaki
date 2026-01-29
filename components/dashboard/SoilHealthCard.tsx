import React from 'react';
import { Land } from '../../types';
import { Card, Button, Badge } from '../ui/Common';
import { Sprout, Droplets, Thermometer, ArrowRight, MapPin, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SoilHealthCardProps {
  activeLand: Land | undefined;
}

const Gauge: React.FC<{ value: number; label: string; unit: string; min: number; max: number; idealMin: number; idealMax: number }> = ({ value, label, unit, min, max, idealMin, idealMax }) => {
  const percentage = (value - min) / (max - min) * 100;
  const idealMinPercentage = (idealMin - min) / (max - min) * 100;
  const idealMaxPercentage = (idealMax - min) / (max - min) * 100;
  const inRange = value >= idealMin && value <= idealMax;

  return (
    <div>
      <div className="flex justify-between items-end mb-1">
        <span className="text-sm font-medium text-gray-600">{label}</span>
        <span className={`font-bold text-lg ${inRange ? 'text-primary' : 'text-yellow-600'}`}>{value}{unit}</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2.5 relative">
        <div className="absolute bg-green-200 h-2.5 rounded-full" style={{ left: `${idealMinPercentage}%`, width: `${idealMaxPercentage - idealMinPercentage}%` }}></div>
        <div className={`absolute top-0 h-full w-1 -ml-0.5 rounded-full ${inRange ? 'bg-primary' : 'bg-yellow-500'}`} style={{ left: `${percentage}%` }}></div>
      </div>
    </div>
  );
};

export const SoilHealthCard: React.FC<SoilHealthCardProps> = ({ activeLand }) => {
  const navigate = useNavigate();

  if (!activeLand) {
    return (
      <Card className="flex flex-col items-center justify-center text-center py-10">
        <XCircle size={32} className="text-gray-400 mb-2" />
        <h3 className="font-bold text-gray-700">No Active Land</h3>
        <p className="text-sm text-gray-500 mt-1">Please select a land from the header to view soil details.</p>
        <Button variant="ghost" size="sm" className="mt-4" onClick={() => navigate('/app/lands')}>
          Go to Land Management
        </Button>
      </Card>
    );
  }

  const { name, soilType, soilPH, soilMoisture } = activeLand;
  
  // Simplified quality score calculation
  const getPhScore = (ph: number) => {
    if (ph >= 6.5 && ph <= 7.5) return 100;
    if (ph < 6.5) return Math.max(0, 100 - (6.5 - ph) * 20);
    return Math.max(0, 100 - (ph - 7.5) * 20);
  };
  const getMoistureScore = (moisture: number) => {
    if (moisture >= 60 && moisture <= 80) return 100;
    if (moisture < 60) return Math.max(0, 100 - (60 - moisture) * 2);
    return Math.max(0, 100 - (moisture - 80));
  };

  const qualityScore = Math.round((getPhScore(soilPH) + getMoistureScore(soilMoisture)) / 2);

  // FIX: Widen the return type to be fully compatible with the Badge component's variant prop.
  const getQualityBadge = (score: number): { label: string; variant: 'success' | 'warning' | 'danger' | 'info' | 'neutral' } => {
    if (score > 85) return { label: 'Excellent', variant: 'success' };
    if (score > 60) return { label: 'Good', variant: 'info' };
    if (score > 40) return { label: 'Moderate', variant: 'warning' };
    return { label: 'Needs Attention', variant: 'danger' };
  };
  
  const quality = getQualityBadge(qualityScore);

  return (
    <Card className="flex flex-col">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-gray-800">Soil Health</h3>
          <p className="text-sm text-gray-500 flex items-center gap-1">
            <MapPin size={12} /> {name}
          </p>
        </div>
        <Badge variant={quality.variant}>{quality.label}</Badge>
      </div>
      
      <div className="flex-1 flex flex-col justify-center mt-4 space-y-4">
        <div className="flex items-center justify-between text-sm">
          <span className="flex items-center gap-2 text-gray-600 font-medium">
            <Sprout size={16} className="text-primary"/> Soil Type
          </span>
          <span className="font-bold text-gray-800">{soilType}</span>
        </div>
        
        <Gauge 
          value={soilPH} 
          label="pH Level" 
          unit="" 
          min={4} max={9} 
          idealMin={6.5} idealMax={7.5} 
        />
        
        <Gauge 
          value={soilMoisture} 
          label="Moisture" 
          unit="%" 
          min={0} max={100} 
          idealMin={60} idealMax={80} 
        />
      </div>

      <Button variant="ghost" size="sm" className="w-full mt-6 group" onClick={() => navigate('/app/lands')}>
        Manage Land Details
        <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
      </Button>
    </Card>
  );
};