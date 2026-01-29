import React, { useState } from 'react';
import { Card, Button, Input } from '../ui/Common';
import { Zap, Droplets, Sprout, Thermometer, Wind, CloudRain, Sun, HelpCircle, BarChart, CheckCircle, BrainCircuit } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// --- Constants and Types ---
const SOIL_DEMAND_FACTORS = { Sandy: 1.15, Loamy: 1.00, Clay: 0.85, Black: 0.80, 'Red Soil': 0.95, Alluvial: 0.90 };
const SOIL_RETENTION_FACTORS = { Sandy: 0.30, Loamy: 0.60, Clay: 0.70, Black: 0.75, 'Red Soil': 0.50, Alluvial: 0.65 };
type SoilType = keyof typeof SOIL_DEMAND_FACTORS;

interface FormData {
  previous_irrigation: string;
  soil_type: SoilType;
  t_max: string;
  t_min: string;
  humidity: string;
  rainfall: string;
  et0: string; // Optional
}

interface BreakdownStep {
  label: string;
  value: string;
  color: 'text-gray-700' | 'text-green-600' | 'text-red-600' | 'text-blue-600';
}

interface CalculationResult {
  recommendation: number;
  breakdown: BreakdownStep[];
  reasoning: string;
}

const initialFormState: FormData = {
  previous_irrigation: '5',
  soil_type: 'Loamy',
  t_max: '34',
  t_min: '25',
  humidity: '70',
  rainfall: '0',
  et0: '',
};

// FIX: Define variants for framer-motion animations to fix prop type errors.
const resultVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
};

// --- Main Component ---
export const IrrigationCalculator: React.FC = () => {
  const [formData, setFormData] = useState<FormData>(initialFormState);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};
    const requiredFields: (keyof FormData)[] = ['previous_irrigation', 't_max', 't_min', 'humidity', 'rainfall'];
    
    requiredFields.forEach(field => {
      if (!formData[field] || isNaN(parseFloat(formData[field]))) {
        newErrors[field] = "This field is required and must be a number.";
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCalculate = () => {
    if (!validate()) {
      setResult(null);
      return;
    }

    const data = {
      prevIrrigation: parseFloat(formData.previous_irrigation),
      soilType: formData.soil_type,
      tMax: parseFloat(formData.t_max),
      tMin: parseFloat(formData.t_min),
      rainfall: parseFloat(formData.rainfall),
      et0: formData.et0 ? parseFloat(formData.et0) : undefined,
    };
    
    const breakdown: BreakdownStep[] = [];
    let reasoning = "";

    // Step 1: Estimate Daily Crop Water Demand
    let dailyWaterDemand = 0;
    if (data.et0) {
      dailyWaterDemand = data.et0;
      breakdown.push({ label: 'Base ET₀ Demand', value: `+${dailyWaterDemand.toFixed(1)} mm`, color: 'text-gray-700' });
    } else {
      const tMean = (data.tMax + data.tMin) / 2;
      // Using a corrected, scientifically-accepted approximation of Hargreaves equation,
      // assuming an average extraterrestrial radiation (Ra) for the region.
      dailyWaterDemand = 0.0345 * (tMean + 17.8) * Math.sqrt(Math.max(0, data.tMax - data.tMin));
      breakdown.push({ label: 'Estimated ET Demand', value: `+${dailyWaterDemand.toFixed(1)} mm`, color: 'text-gray-700' });
    }

    // Edge Case: Extreme Heat
    if (data.tMax >= 38) {
      const adjustment = dailyWaterDemand * 0.15;
      dailyWaterDemand += adjustment;
      breakdown.push({ label: 'Extreme Heat Adjustment', value: `+${adjustment.toFixed(1)} mm`, color: 'text-red-600' });
      reasoning += "High temperatures increase water demand significantly. ";
    }
    // Edge Case: Low Evaporation
    if (data.tMax <= 22) {
      const adjustment = dailyWaterDemand * 0.20;
      dailyWaterDemand -= adjustment;
      breakdown.push({ label: 'Low Evaporation Adjustment', value: `-${adjustment.toFixed(1)} mm`, color: 'text-blue-600' });
      reasoning += "Cooler weather reduces the rate of water evaporation from the soil. ";
    }

    // Step 2: Apply Soil Adjustment Factor
    const soilFactor = SOIL_DEMAND_FACTORS[data.soilType];
    const soilAdjustedDemand = dailyWaterDemand * soilFactor;
    const soilAdjustment = soilAdjustedDemand - dailyWaterDemand;
    breakdown.push({ label: `Soil Adjustment (${data.soilType})`, value: `${soilAdjustment >= 0 ? '+' : ''}${soilAdjustment.toFixed(1)} mm`, color: 'text-gray-700' });

    // Step 3: Account for Effective Rainfall
    const effectiveRainfall = data.rainfall * 0.7;
    breakdown.push({ label: 'Effective Rainfall Deduction', value: `-${effectiveRainfall.toFixed(1)} mm`, color: 'text-blue-600' });

    // Step 4: Account for Residual Moisture
    const retentionFactor = SOIL_RETENTION_FACTORS[data.soilType];
    const residualMoisture = data.prevIrrigation * retentionFactor;
    breakdown.push({ label: 'Residual Moisture Deduction', value: `-${residualMoisture.toFixed(1)} mm`, color: 'text-blue-600' });

    // Step 5: Final Irrigation Recommendation
    let recommendedIrrigation = soilAdjustedDemand - effectiveRainfall - residualMoisture;

    // Edge Case: Significant Rainfall
    if (data.rainfall >= dailyWaterDemand) {
      recommendedIrrigation = 0;
      reasoning = "Today's rainfall has fully met the crop's water requirements. No additional irrigation is needed. ";
    }

    // Edge Case: Soil Saturation Risk
    if ((data.soilType === 'Clay' || data.soilType === 'Black') && data.prevIrrigation > 20) {
      const saturationAdj = recommendedIrrigation * 0.20;
      recommendedIrrigation -= saturationAdj;
      breakdown.push({ label: 'Saturation Risk Adjustment', value: `-${saturationAdj.toFixed(1)} mm`, color: 'text-red-600' });
      reasoning += "Reduced irrigation to prevent waterlogging in heavy soil. ";
    }

    recommendedIrrigation = Math.max(0, recommendedIrrigation);
    
    // Final reasoning summary
    if (recommendedIrrigation > 0 && !reasoning) {
        reasoning = `The recommendation is based on today's weather and the water-holding capacity of your ${data.soilType.toLowerCase()} soil. It accounts for moisture remaining from yesterday's irrigation.`;
    } else if (recommendedIrrigation === 0 && !reasoning) {
        reasoning = "Sufficient moisture from recent rain and previous irrigation means no watering is needed today, conserving water.";
    }


    setResult({
      recommendation: recommendedIrrigation,
      breakdown,
      reasoning
    });
  };
  
  const InputField: React.FC<{name: keyof FormData, label: string, icon: React.ReactElement, unit: string}> = ({name, label, icon, unit}) => (
      <div>
        <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-1.5">{icon}{label}</label>
        <div className="relative">
            <Input 
                type="number"
                value={formData[name]}
                onChange={e => {
                    setFormData(prev => ({ ...prev, [name]: e.target.value }));
                    if (errors[name]) setErrors(prev => ({...prev, [name]: undefined}));
                }}
                error={errors[name]}
                className="pr-12"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">{unit}</span>
        </div>
      </div>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      {/* --- Inputs Column --- */}
      <div className="space-y-4">
        <Card className="p-4">
          <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2 flex items-center gap-2"><Sprout size={18} className="text-primary" /> Soil & History</h3>
          <div className="space-y-4">
              <InputField name="previous_irrigation" label="Previous Day’s Irrigation" icon={<Droplets size={16} />} unit="mm"/>
              <div>
                <label className="text-sm font-medium text-gray-700 flex items-center gap-2 mb-1.5"><Sprout size={16}/>Soil Type</label>
                <select 
                    value={formData.soil_type}
                    onChange={e => setFormData(prev => ({...prev, soil_type: e.target.value as SoilType}))}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none"
                >
                    {Object.keys(SOIL_DEMAND_FACTORS).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
          </div>
        </Card>
        <Card className="p-4">
          <h3 className="font-semibold text-gray-700 mb-4 border-b pb-2 flex items-center gap-2"><Sun size={18} className="text-primary" /> Weather Conditions</h3>
          <div className="grid grid-cols-2 gap-4">
              <InputField name="t_max" label="Max Temperature" icon={<Thermometer size={16} />} unit="°C"/>
              <InputField name="t_min" label="Min Temperature" icon={<Thermometer size={16} />} unit="°C"/>
              <InputField name="humidity" label="Rel. Humidity" icon={<Wind size={16} />} unit="%"/>
              <InputField name="rainfall" label="Rainfall Today" icon={<CloudRain size={16} />} unit="mm"/>
              <div className="col-span-2">
                 <InputField name="et0" label="Reference ET₀ (Optional)" icon={<HelpCircle size={16} />} unit="mm/day"/>
              </div>
          </div>
        </Card>
        <Button onClick={handleCalculate} className="w-full py-3"><Zap size={18}/> Calculate Irrigation</Button>
      </div>

      {/* --- Results Column --- */}
      <div>
        <AnimatePresence>
        {result ? (
            <motion.div variants={resultVariants} initial="hidden" animate="visible" exit="exit">
                <Card className="bg-gradient-to-br from-blue-50 to-soft/30 border-primary sticky top-24">
                    <h3 className="font-semibold text-gray-700 mb-2">Recommendation</h3>
                    <div className="text-center bg-white p-4 rounded-xl border border-gray-200 shadow-inner">
                        <p className="text-6xl font-bold text-primary tracking-tight">{result.recommendation.toFixed(1)}</p>
                        <p className="text-lg font-medium text-gray-500">mm</p>
                        <p className="text-sm font-semibold text-gray-800 mt-2">Recommended Irrigation Today</p>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-semibold text-gray-700 mb-2 text-sm flex items-center gap-2"><BarChart size={16} /> Calculation Breakdown</h4>
                        <div className="space-y-1.5 text-sm p-3 bg-white/70 rounded-lg border">
                            {result.breakdown.map((step, i) => (
                                <div key={i} className="flex justify-between items-center">
                                    <span className="text-gray-600">{step.label}</span>
                                    <span className={`font-bold ${step.color}`}>{step.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-6">
                        <h4 className="font-semibold text-gray-700 mb-2 text-sm flex items-center gap-2"><BrainCircuit size={16} /> Reasoning Summary</h4>
                        <div className="p-3 bg-yellow-50 text-yellow-800 text-xs rounded-lg border border-yellow-100 leading-relaxed">
                            {result.reasoning}
                        </div>
                    </div>
                </Card>
            </motion.div>
        ) : (
             <Card className="text-center py-20 text-gray-500 border-dashed">
                <Zap size={32} className="mx-auto mb-2 text-gray-400" />
                <h3 className="font-bold text-lg text-gray-700">Awaiting Calculation</h3>
                <p className="text-sm mt-1">Fill in the details on the left to get your daily irrigation recommendation.</p>
             </Card>
        )}
        </AnimatePresence>
      </div>
    </div>
  );
};