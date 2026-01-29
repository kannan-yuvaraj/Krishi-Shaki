import React from 'react';
import { Card, Badge, Button } from '../ui/Common';
import { ConsumerProfile, Land, FarmerProfile } from '../../types';
import { Sparkles, ArrowRight, Star, Image as ImageIcon, Plus } from 'lucide-react';

interface ConsumerHomePageProps {
  profile: ConsumerProfile;
  onViewDetails: (landId: string) => void;
  onViewFarmer: (farmerId: string) => void;
  onAddToCart: (landId: string) => void;
  lands: Land[];
  farmers: FarmerProfile[];
}

const AIWelcomeCard: React.FC<{ name: string }> = ({ name }) => {
  const recommendations = ["Organic Tomatoes", "A2 Milk", "Fresh Spinach"];
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-soft to-white border border-green-100 p-6 shadow-soft">
       <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 bg-ai/10 rounded-lg">
          <Sparkles size={18} className="text-ai" />
        </div>
        <span className="text-sm font-semibold text-ai uppercase tracking-wider">For You</span>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 leading-snug">
        Good morning, {name} 👋
      </h2>
      <p className="text-gray-600 text-sm mt-1">Based on your recent purchases, you might like these:</p>
      <div className="flex gap-2 mt-4 overflow-x-auto pb-2 scrollbar-hide">
        {recommendations.map(rec => (
          <button key={rec} className="whitespace-nowrap px-3 py-1.5 bg-white text-primary text-sm font-semibold rounded-full border border-gray-200 hover:bg-green-50 transition-colors shadow-sm">
            {rec}
          </button>
        ))}
      </div>
    </div>
  );
};

const ProductCard: React.FC<{ land: Land; farmer: FarmerProfile, onViewDetails: (landId: string) => void, onViewFarmer: (farmerId: string) => void, onAddToCart: (landId: string) => void }> = ({ land, farmer, onViewDetails, onViewFarmer, onAddToCart }) => {
    const [freshness, setFreshness] = React.useState<{ percent: number, isExpired: boolean }>({ percent: 0, isExpired: true });

    React.useEffect(() => {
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

    const getPriceDisplay = (crop: string) => {
        if (crop.includes('Rice')) return { price: 22.5, unit: 'kg' };
        if (crop.includes('Coconut')) return { price: 35, unit: 'pc' };
        return { price: 45, unit: 'kg' };
    };

    const priceData = getPriceDisplay(land.crop);

    return (
    <Card className="w-48 shrink-0 snap-start flex flex-col group" onClick={() => onViewDetails(land.id)}>
        <div className="relative aspect-[4/3] bg-gray-100 rounded-xl mb-3 overflow-hidden">
            {land.imageUrl ? (
                <img src={land.imageUrl} alt={land.crop} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
            ) : (
                <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon size={32} className="text-gray-300" />
                </div>
            )}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-black/20 to-transparent"></div>
            <div className="absolute top-2 left-2 flex flex-wrap gap-1">
                {farmer.certifications.map(cert => (
                    <Badge key={cert} variant="neutral" className="!text-xs !py-0.5 !px-1.5 bg-black/40 text-white border-white/20 backdrop-blur-sm">
                        {cert}
                    </Badge>
                ))}
            </div>
        </div>
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-gray-800 truncate text-base">{land.crop}</p>
                <p className="text-xs text-gray-500 font-mono">ID: {land.id}</p>
            </div>
            {freshness.isExpired ? (
                 <Badge variant="danger">Expired</Badge>
            ) : (
                 <Badge variant="success">{freshness.percent}% Fresh</Badge>
            )}
        </div>
        <p className="text-xs text-gray-500 mt-1">
            From <button onClick={(e) => { e.stopPropagation(); onViewFarmer(farmer.id); }} className="font-semibold text-primary hover:underline">{farmer.name}</button>
        </p>
        <div className="flex items-center justify-between mt-auto pt-3">
            <span className="font-bold text-primary">₹{priceData.price}<span className="text-xs font-normal text-gray-500">/{priceData.unit}</span></span>
            <Button size="sm" variant="secondary" className="!rounded-lg !px-3 !py-1.5" onClick={(e) => { e.stopPropagation(); onAddToCart(land.id); }}>
                <Plus size={14} strokeWidth={3} /> Add
            </Button>
        </div>
    </Card>
    );
};

const FarmerCard: React.FC<{ farmer: FarmerProfile, onViewFarmer: (farmerId: string) => void }> = ({ farmer, onViewFarmer }) => (
    <Card className="w-64 shrink-0 snap-start flex items-center gap-4 cursor-pointer" onClick={() => onViewFarmer(farmer.id)}>
        <div className="w-12 h-12 bg-soft text-primary rounded-full flex items-center justify-center text-xl font-bold border-2 border-white shadow-md shrink-0">
          {farmer.name.charAt(0)}
        </div>
        <div>
            <p className="font-bold text-gray-800">{farmer.name}</p>
            <p className="text-xs text-gray-500">{farmer.location}</p>
            <div className="flex items-center gap-1 text-xs text-yellow-500 mt-1">
                <Star size={12} fill="currentColor" />
                <span className="font-bold text-gray-700">{(farmer.trustScore / 20).toFixed(1)}</span>
                <span className="text-gray-500">(Verified)</span>
            </div>
        </div>
    </Card>
);

export const ConsumerHomePage: React.FC<ConsumerHomePageProps> = ({ profile, onViewDetails, onViewFarmer, onAddToCart, lands, farmers }) => {
  return (
    <div className="space-y-8 p-4">
      {/* AI Welcome Card */}
      <AIWelcomeCard name={profile.name} />

      {/* Fresh This Week Section */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xl font-bold text-gray-800">Fresh This Week</h3>
          <Button variant="ghost" size="sm">View All <ArrowRight size={14}/></Button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-hide">
            {lands.slice(0, 4).map(land => {
                const farmer = farmers.find(f => f.id === land.farmerId);
                if (!farmer) return null;
                return <ProductCard key={land.id} land={land} farmer={farmer} onViewDetails={onViewDetails} onViewFarmer={onViewFarmer} onAddToCart={onAddToCart} />
            })}
        </div>
      </div>

      {/* Featured Farmers Section */}
      <div>
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-xl font-bold text-gray-800">Featured Farmers</h3>
          <Button variant="ghost" size="sm">View All <ArrowRight size={14}/></Button>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 snap-x scrollbar-hide">
            {farmers.map(farmer => (
                <FarmerCard key={farmer.id} farmer={farmer} onViewFarmer={onViewFarmer} />
            ))}
        </div>
      </div>
    </div>
  );
};