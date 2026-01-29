import React, { useState } from 'react';
import { Card, Button, Input, Modal, Badge } from '../ui/Common';
import { Search, SlidersHorizontal, LayoutGrid, List, Image as ImageIcon, Plus } from 'lucide-react';
import { Land, FarmerProfile } from '../../types';
import { getPriceData } from '../../constants';

interface SearchPageProps {
  onViewDetails: (landId: string) => void;
  onViewFarmer: (farmerId: string) => void;
  onAddToCart: (landId: string) => void;
  lands: Land[];
  farmers: FarmerProfile[];
}

const ProductCard: React.FC<{ land: Land; farmer: FarmerProfile; onViewDetails: (landId: string) => void; onViewFarmer: (farmerId: string) => void; onAddToCart: (landId: string) => void; }> = ({ land, farmer, onViewDetails, onViewFarmer, onAddToCart }) => {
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
    
    const priceData = getPriceData(land.crop);

    return (
    <Card className="flex flex-col hover:shadow-md transition-shadow group" onClick={() => onViewDetails(land.id)}>
        <div className="relative aspect-video bg-gray-100 rounded-xl mb-3 overflow-hidden">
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

const ProductRow: React.FC<{ land: Land; farmer: FarmerProfile; onViewDetails: (landId: string) => void; onViewFarmer: (farmerId: string) => void; onAddToCart: (landId: string) => void; }> = ({ land, farmer, onViewDetails, onViewFarmer, onAddToCart }) => {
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
    
    const priceData = getPriceData(land.crop);

    return (
        <Card className="p-3 flex items-center gap-4 hover:shadow-md transition-shadow group" onClick={() => onViewDetails(land.id)}>
            <div className="w-20 h-20 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center overflow-hidden">
                {land.imageUrl ? (
                    <img src={land.imageUrl} alt={land.crop} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                    <ImageIcon size={32} className="text-gray-300" />
                )}
            </div>
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <p className="font-bold text-gray-800">{land.crop}</p>
                    {freshness.isExpired ? (
                        <Badge variant="danger">Expired</Badge>
                    ) : (
                        <Badge variant="success">{freshness.percent}% Fresh</Badge>
                    )}
                </div>
                <p className="text-xs text-gray-500 font-mono">ID: {land.id}</p>
                <p className="text-xs text-gray-500 mt-1">
                    From <button onClick={(e) => { e.stopPropagation(); onViewFarmer(farmer.id); }} className="font-semibold text-primary hover:underline">{farmer.name}</button>
                </p>
                 <span className="font-bold text-primary text-sm mt-1 block">₹{priceData.price}<span className="text-xs font-normal text-gray-500">/{priceData.unit}</span></span>
            </div>
            <Button size="sm" variant="secondary" className="!rounded-lg !px-3 !py-1.5" onClick={(e) => { e.stopPropagation(); onAddToCart(land.id); }}>
                <Plus size={14} strokeWidth={3} /> Add
            </Button>
        </Card>
    );
};


const FilterModal: React.FC<{ isOpen: boolean, onClose: () => void }> = ({ isOpen, onClose }) => {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Filters">
            <div className="space-y-6">
                <div>
                    <h4 className="font-semibold mb-2">Category</h4>
                    <div className="flex flex-wrap gap-2">
                        {['Vegetables', 'Fruits', 'Grains', 'Dairy', 'All'].map(cat => (
                            <Button key={cat} variant="outline" size="sm" className="!rounded-full">{cat}</Button>
                        ))}
                    </div>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Preferences</h4>
                    <div className="flex items-center gap-2">
                        <input type="checkbox" id="organic" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
                        <label htmlFor="organic" className="text-sm font-medium text-gray-700">Organic Only</label>
                    </div>
                </div>
                <div className="flex justify-end gap-2 pt-4 border-t">
                    <Button variant="ghost" onClick={onClose}>Clear All</Button>
                    <Button onClick={onClose}>Apply Filters</Button>
                </div>
            </div>
        </Modal>
    );
};


export const ConsumerSearchPage: React.FC<SearchPageProps> = ({ onViewDetails, onViewFarmer, onAddToCart, lands, farmers }) => {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [view, setView] = useState<'grid' | 'list'>('grid');

    const searchResults = searchQuery
        ? lands.filter(land => {
            const farmer = farmers.find(f => f.id === land.farmerId);
            const query = searchQuery.toLowerCase();
            const matchesCrop = land.crop.toLowerCase().includes(query);
            const matchesFarmer = farmer ? farmer.name.toLowerCase().includes(query) : false;
            return matchesCrop || matchesFarmer;
        })
        : lands;

    return (
        <div className="h-full flex flex-col">
            {/* Sticky Header */}
            <div className="sticky top-0 z-10 bg-bg/95 backdrop-blur-sm border-b border-gray-200 shrink-0">
                <div className="px-4 py-3 space-y-2">
                    <div className="flex gap-2">
                        <div className="relative flex-1">
                            <Input 
                                placeholder="Search crops, farmers..."
                                className="pl-10"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                            <Search size={20} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        </div>
                        <div className="flex items-center bg-gray-100 p-1 rounded-xl border">
                           <button onClick={() => setView('grid')} className={`p-1.5 rounded-lg transition-colors ${view === 'grid' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`} title="Grid View">
                                <LayoutGrid size={20} />
                            </button>
                            <button onClick={() => setView('list')} className={`p-1.5 rounded-lg transition-colors ${view === 'list' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`} title="List View">
                                <List size={20} />
                            </button>
                        </div>
                        <Button variant="outline" className="!px-3" onClick={() => setIsFilterOpen(true)}>
                            <SlidersHorizontal size={20} />
                        </Button>
                    </div>
                    
                    {searchQuery && (
                        <p className="text-xs text-gray-600">Showing <strong>{searchResults.length} results</strong> for "{searchQuery}"</p>
                    )}
                </div>
            </div>
            
            {/* Scrollable Content */}
            <div className="p-4 overflow-y-auto flex-grow">
                 {searchResults.length > 0 ? (
                    view === 'grid' ? (
                         <div className="grid grid-cols-2 gap-4">
                            {searchResults.map(land => {
                                const farmer = farmers.find(f => f.id === land.farmerId);
                                if (!farmer) return null;
                                return <ProductCard key={land.id} land={land} farmer={farmer} onViewDetails={onViewDetails} onViewFarmer={onViewFarmer} onAddToCart={onAddToCart} />
                            })}
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {searchResults.map(land => {
                                 const farmer = farmers.find(f => f.id === land.farmerId);
                                 if (!farmer) return null;
                                return <ProductRow key={land.id} land={land} farmer={farmer} onViewDetails={onViewDetails} onViewFarmer={onViewFarmer} onAddToCart={onAddToCart} />
                            })}
                        </div>
                    )
                 ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                        <Search size={40} className="mx-auto mb-2 text-gray-400" />
                        <h3 className="font-bold text-lg text-gray-700">
                            {searchQuery ? 'No Results Found' : 'Search for Fresh Produce'}
                        </h3>
                        <p className="text-sm mt-1 max-w-xs mx-auto">
                             {searchQuery ? `Try searching for something else.` : 'Find crops from trusted local farmers.'}
                        </p>
                    </div>
                )}
            </div>

            <FilterModal isOpen={isFilterOpen} onClose={() => setIsFilterOpen(false)} />
        </div>
    );
};