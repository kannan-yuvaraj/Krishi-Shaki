import React from 'react';
import { FarmerProfile, Land } from '../../types';
import { ArrowLeft, MapPin, Star, Award, ShieldCheck, Sprout, Image as ImageIcon } from 'lucide-react';
import { Button, Card, Badge } from '../ui/Common';

interface FarmerProfilePublicPageProps {
  farmer: FarmerProfile;
  lands: Land[]; // Lands belonging to this farmer
  onBack: () => void;
  onViewProduct: (landId: string) => void;
}

const ProductCard: React.FC<{ land: Land; onView: () => void }> = ({ land, onView }) => {
    return (
        <Card onClick={onView} className="p-3 cursor-pointer hover:shadow-md group">
            <div className="aspect-video bg-gray-100 rounded-lg mb-2 overflow-hidden">
                {land.imageUrl ? (
                    <img src={land.imageUrl} alt={land.crop} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center">
                        <ImageIcon size={24} className="text-gray-300" />
                    </div>
                )}
            </div>
            <p className="font-bold text-sm text-gray-800">{land.crop}</p>
            <p className="text-xs text-gray-500">{land.sizeAcres} acres</p>
        </Card>
    );
};

export const FarmerProfilePublicPage: React.FC<FarmerProfilePublicPageProps> = ({ farmer, lands, onBack, onViewProduct }) => {
    const farmerStory = `Meet ${farmer.name}, a passionate farmer from ${farmer.location} with over ${farmer.experienceYears} years of experience in sustainable agriculture. Committed to organic practices, ${farmer.name} ensures every crop is grown with care, combining traditional wisdom with modern techniques for the best quality produce.`;
  
    return (
    <div className="h-full flex flex-col bg-gray-50">
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="!p-2" onClick={onBack}>
            <ArrowLeft size={20} />
          </Button>
          <h1 className="text-xl font-bold text-gray-800">Farmer Profile</h1>
        </div>
      </header>
      
      <div className="flex-1 overflow-y-auto">
        {/* Profile Header */}
        <div className="p-4 bg-white">
            <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-soft text-primary rounded-full flex items-center justify-center text-4xl font-bold border-4 border-white shadow-md shrink-0">
                    {farmer.name.charAt(0)}
                </div>
                <div>
                    <h2 className="text-2xl font-bold text-gray-800">{farmer.name}</h2>
                    <p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin size={14}/> {farmer.location}</p>
                    <div className="flex items-center gap-3 mt-2">
                        <div className="flex items-center gap-1 text-sm text-yellow-600 font-semibold">
                            <Star size={14} fill="currentColor" />
                            <span>{(farmer.trustScore / 20).toFixed(1)}</span>
                        </div>
                         <div className="flex items-center gap-1 text-sm text-primary font-semibold">
                            <ShieldCheck size={14} />
                            <span>Trust Score: {farmer.trustScore}</span>
                        </div>
                    </div>
                </div>
            </div>
             <div className="mt-4">
                <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-2">About</p>
                <p className="text-sm text-gray-600 leading-relaxed">{farmerStory}</p>
            </div>
            <div className="mt-4">
                 <p className="text-xs uppercase font-bold tracking-wider text-gray-500 mb-2">Certifications</p>
                 <div className="flex flex-wrap gap-2">
                    {farmer.certifications.map(cert => (
                        <Badge key={cert} variant="success" className="flex items-center gap-1.5"><Award size={14}/> {cert}</Badge>
                    ))}
                 </div>
            </div>
        </div>
        
        {/* Products */}
        <div className="p-4 mt-4">
            <h3 className="text-lg font-bold text-gray-800 mb-3 flex items-center gap-2"><Sprout size={18}/> Products from {farmer.name}</h3>
            {lands.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {lands.map(land => (
                        <ProductCard key={land.id} land={land} onView={() => onViewProduct(land.id)} />
                    ))}
                </div>
            ) : (
                <Card className="text-center py-10 text-gray-500 border-dashed">
                    No products listed at the moment.
                </Card>
            )}
        </div>
      </div>
    </div>
  );
};