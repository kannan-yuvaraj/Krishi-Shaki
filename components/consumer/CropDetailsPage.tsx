import React, { useState } from 'react';
import { Land, FarmerProfile, Activity } from '../../types';
import { MOCK_ACTIVITIES, getPriceData } from '../../constants';
import { Image as ImageIcon, ShieldCheck, User, ArrowLeft, Minus, Plus, ShoppingCart } from 'lucide-react';
import { Button } from '../ui/Common';

interface CropDetailsPageProps {
  land: Land;
  farmer: FarmerProfile;
  onBack: () => void;
  onViewFarmer: (farmerId: string) => void;
  onAddToCart: (landId: string, quantity: number) => void;
}

const getQualityTier = (score: number) => {
  if (score > 85) return "Premium Table Grade";
  if (score > 70) return "Grade A";
  if (score > 50) return "Standard Grade";
  return "Below Grade";
};

const getHarvestWindow = (startDateStr: string, days: number) => {
    const start = new Date(startDateStr);
    const end = new Date(start);
    end.setDate(start.getDate() + days);

    const startDay = start.getDate();
    const startMonth = start.toLocaleString('default', { month: 'short' });
    
    const endDay = end.getDate();
    const endMonth = end.toLocaleString('default', { month: 'short' });
    const endYear = end.getFullYear();

    return { start: `${startDay} ${startMonth}`, end: `${endDay} ${endMonth} ${endYear}` };
};


export const CropDetailsPage: React.FC<CropDetailsPageProps> = ({ land, farmer, onBack, onViewFarmer, onAddToCart }) => {
    const [freshness, setFreshness] = useState<{ percent: number, isExpired: boolean }>({ percent: 0, isExpired: true });
    const [quantity, setQuantity] = useState(1);
    const [added, setAdded] = useState(false);

    React.useEffect(() => {
        const harvest = new Date(land.harvestDate);
        const endDate = new Date(harvest);
        endDate.setDate(harvest.getDate() + land.freshnessWindowDays);

        const updateFreshness = () => {
            const today = new Date();
            const totalDuration = endDate.getTime() - harvest.getTime();
            const elapsedDuration = today.getTime() - harvest.getTime();
            
            let percent = 0;
            let isExpired = true;

            if (elapsedDuration >= totalDuration || totalDuration <= 0) {
              isExpired = true;
              percent = 0;
            } else if (elapsedDuration <= 0) {
              isExpired = false;
              percent = 100;
            } else {
              isExpired = false;
              percent = Math.round((1 - (elapsedDuration / totalDuration)) * 100);
            }
            setFreshness({ percent, isExpired });
        };

        updateFreshness();
        const interval = setInterval(updateFreshness, 60000); 
        return () => clearInterval(interval);
    }, [land.harvestDate, land.freshnessWindowDays]);

    const handleAddToCart = () => {
        onAddToCart(land.id, quantity);
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
    };

    const priceData = getPriceData(land.crop);
    const relevantActivities = MOCK_ACTIVITIES.filter(act => act.landId === land.id || act.label.includes(land.name));
    const farmerStory = `Meet ${farmer.name}, a passionate farmer from ${farmer.location} with over ${farmer.experienceYears} years of experience in sustainable agriculture. Committed to organic practices, ${farmer.name} ensures every crop is grown with care, combining traditional wisdom with modern techniques for the best quality produce.`;
    const harvestWindow = getHarvestWindow(land.harvestDate, land.freshnessWindowDays);
    const qualityTier = getQualityTier(land.healthScore);

    return (
        <div className="h-full flex flex-col">
            <div className="passport-body flex-1 overflow-y-auto text-sm pb-24">
                {/* Header */}
                <header className="bg-passport text-passport-text sticky top-0 z-10">
                    <div className="max-w-7xl mx-auto px-4 md:px-8 py-2 text-xs font-semibold flex justify-between items-center">
                    <button onClick={onBack} className="cursor-pointer hover:text-white flex items-center gap-2">
                        <ArrowLeft size={16} /> BACK
                    </button>
                    <span>KRISHI SAKHI DIGITAL REGISTRY</span>
                    </div>
                </header>

                {/* Main Content */}
                <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
                    {/* Title Section */}
                    <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                        <div>
                            <h1 className="text-4xl font-bold text-gray-800">{land.crop}</h1>
                            <div className="flex items-center gap-3 mt-3 text-xs">
                                <div className="bg-gray-100 border border-gray-200 px-3 py-1 rounded-md">
                                    <span className="font-semibold text-gray-500 mr-2">REGISTRY INDEX:</span>
                                    <span className="font-bold text-gray-700 font-mono">{land.id}</span>
                                </div>
                                <div className="bg-gray-100 border border-gray-200 px-3 py-1 rounded-md">
                                    <span className="font-semibold text-gray-500 mr-2">HIGH RELIABILITY (SCORE: {land.healthScore}%)</span>
                                </div>
                            </div>
                        </div>
                        {land.status === 'active' && (
                        <div className="bg-green-100 text-green-800 font-bold text-xs px-4 py-2 rounded-md flex items-center gap-2 border border-green-200">
                            <ShieldCheck size={14} /> ACTIVE: REGISTRY ID ENTRY
                        </div>
                        )}
                    </div>

                    {/* Grid */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
                        {/* Left Column */}
                        <div className="lg:col-span-2 space-y-8">
                            {/* Vitality Check */}
                            <div>
                                <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-2">Atmospheric Vitality Check</p>
                                <div className="bg-white p-4 rounded-lg border border-gray-200 flex justify-between items-center">
                                    <div className="flex items-center gap-2">
                                        <span className={`w-2 h-2 rounded-full ${freshness.isExpired ? 'bg-red-500' : 'bg-green-500'}`}></span>
                                        <span className="font-semibold text-gray-500">VITALITY SCORE</span>
                                        <span className="font-bold text-lg text-gray-800">{freshness.percent}%</span>
                                    </div>
                                    <div>
                                        <span className="font-semibold text-gray-500 mr-2">STATUS</span>
                                        <span className={`font-bold ${freshness.isExpired ? 'text-red-500' : 'text-green-600'}`}>
                                        {freshness.isExpired ? 'EXPIRED' : 'FRESH'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Info Cards */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="bg-white p-4 rounded-lg border border-gray-200">
                                    <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-3">Origin</p>
                                    <h4 className="font-bold text-lg text-gray-800">
                                    <button onClick={() => onViewFarmer(farmer.id)} className="hover:underline">{farmer.name}</button>
                                    </h4>
                                    <p className="text-xs text-gray-500 mt-1">{farmer.location}</p>
                                </div>
                                <div className="bg-white p-4 rounded-lg border border-gray-200">
                                    <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-3">Harvest Window</p>
                                    <h4 className="font-bold text-lg text-gray-800">{harvestWindow.start}</h4>
                                    <p className="text-gray-600">{harvestWindow.end}</p>
                                </div>
                                <div className="bg-white p-4 rounded-lg border border-gray-200 flex flex-col">
                                    <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-3">Quality Tier</p>
                                    <h4 className="font-bold text-lg text-gray-800 flex-grow">{qualityTier}</h4>
                                    {farmer.certifications.includes('Organic') && (
                                        <span className="bg-green-100 text-green-800 text-xs font-bold px-3 py-1 rounded-md self-start border border-green-200">CERTIFIED ORGANIC</span>
                                    )}
                                </div>
                            </div>

                            {/* Farming Log */}
                            <div>
                            <div className="flex justify-between items-center mb-2">
                                <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Farming Practice Log</p>
                                <p className="text-xs font-semibold text-gray-400">TOTAL ENTRIES: {relevantActivities.length}</p>
                            </div>
                            <div className="bg-white border border-gray-200 rounded-lg">
                                <div className="grid grid-cols-12 p-3 text-xs font-bold text-gray-500 border-b">
                                    <div className="col-span-3">DATE</div>
                                    <div className="col-span-4">ACTIVITY</div>
                                    <div className="col-span-5">DETAILS / NOTES</div>
                                </div>
                                {relevantActivities.length > 0 ? (
                                    <div className="divide-y divide-gray-100">
                                        {relevantActivities.map(act => (
                                            <div key={act.id} className="grid grid-cols-12 p-3 text-sm">
                                                <div className="col-span-3 font-medium text-gray-600">{new Date(act.date).toLocaleDateString()}</div>
                                                <div className="col-span-4 font-semibold text-gray-800">{act.label}</div>
                                                <div className="col-span-5 text-gray-600">{act.details || 'No details'}</div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="p-10 text-center text-gray-400 font-semibold tracking-wider">
                                        INITIAL ENTRIES PENDING VERIFICATION
                                    </div>
                                )}
                            </div>
                            </div>
                        </div>

                        {/* Right Column */}
                        <aside className="lg:col-span-1 space-y-6">
                            <div className="bg-gray-100/70 p-5 rounded-xl">
                                <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-2">Batch Verification Photo</p>
                                <div className="aspect-[4/3] bg-gray-300 rounded-lg flex items-center justify-center">
                                    <ImageIcon size={48} className="text-gray-400" />
                                </div>
                            </div>
                            <div className="bg-gray-100/70 p-5 rounded-xl">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-soft text-primary rounded-full flex items-center justify-center text-xl font-bold shrink-0">{farmer.name.charAt(0)}</div>
                                <div>
                                    <p className="text-xs uppercase font-bold tracking-wider text-gray-500">Lead Cultivator</p>
                                    <h4 className="font-bold text-gray-800">{farmer.name}</h4>
                                </div>
                            </div>
                            <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mt-4 mb-2">Our Story</p>
                            <p className="text-gray-600 leading-relaxed text-xs">{farmerStory}</p>
                            </div>
                        </aside>
                    </div>
                </main>
            </div>
            {/* Sticky Footer */}
            <div className="absolute bottom-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-t border-gray-200 p-3">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="!p-2 h-10 w-10" onClick={() => setQuantity(q => Math.max(1, q-1))}><Minus size={16}/></Button>
                        <span className="font-bold text-lg w-10 text-center">{quantity}</span>
                        <Button variant="outline" size="sm" className="!p-2 h-10 w-10" onClick={() => setQuantity(q => q+1)}><Plus size={16}/></Button>
                        <span className="text-sm text-gray-500 font-medium">{priceData.unit}</span>
                    </div>
                    <Button onClick={handleAddToCart} size="md" className="flex-1 !py-3">
                        <ShoppingCart size={18}/> {added ? "Added!" : `Add to Cart (₹${(priceData.price * quantity).toFixed(2)})`}
                    </Button>
                </div>
            </div>
        </div>
    );
};