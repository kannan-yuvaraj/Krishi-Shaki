import React, { useState } from 'react';
import { Modal, Button, Input } from '../ui/Common';
import { Land, Subscription, SubscriptionFrequency } from '../../types';
import { Calendar, RefreshCw, ShoppingBag } from 'lucide-react';

interface SubscriptionSetupModalProps {
    isOpen: boolean;
    onClose: () => void;
    land: Land;
    onSave: (newSub: Omit<Subscription, 'id' | 'consumerId' | 'consumerName' | 'consumerLocation' | 'status' | 'type'>) => void;
}

export const SubscriptionSetupModal: React.FC<SubscriptionSetupModalProps> = ({ isOpen, onClose, land, onSave }) => {
    const [quantity, setQuantity] = useState('1');
    const [frequency, setFrequency] = useState<SubscriptionFrequency>('weekly');
    const [startDate, setStartDate] = useState(() => {
        const today = new Date();
        today.setDate(today.getDate() + 3); // Default start date 3 days from now
        return today.toISOString().split('T')[0];
    });

    const handleSave = () => {
        const newSub = {
            items: [{ crop: land.crop, quantityKg: parseInt(quantity, 10) }],
            frequency: frequency,
            startDate: startDate,
            nextDelivery: startDate,
        };
        onSave(newSub);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Subscribe to ${land.crop}`}>
            <div className="space-y-6">
                <div className="p-4 bg-gray-50 rounded-lg border flex items-center gap-4">
                    <div className="w-20 h-20 bg-gray-200 rounded-md shrink-0"></div>
                    <div>
                        <h3 className="font-bold text-lg">{land.crop}</h3>
                        <p className="text-sm text-gray-500">From {land.farmerId}</p> {/* In real app, look up farmer name */}
                        <p className="text-sm font-bold text-primary mt-1">₹45 <span className="text-xs font-normal text-gray-500">/ kg</span></p>
                    </div>
                </div>

                {/* Quantity */}
                <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5 flex items-center gap-2">
                        <ShoppingBag size={16}/> How much per delivery?
                    </label>
                    <div className="relative">
                        <Input 
                            type="number" 
                            min="1"
                            value={quantity} 
                            onChange={(e) => setQuantity(e.target.value)} 
                            className="pr-12"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold text-sm">kg</span>
                    </div>
                </div>

                {/* Frequency */}
                <div>
                     <label className="text-sm font-medium text-gray-700 block mb-1.5 flex items-center gap-2">
                        <RefreshCw size={16}/> How often?
                    </label>
                    <div className="flex bg-gray-100 p-1 rounded-xl">
                        {(['weekly', 'bi-weekly', 'monthly'] as SubscriptionFrequency[]).map(freq => (
                            <button 
                                key={freq}
                                onClick={() => setFrequency(freq)}
                                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${frequency === freq ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
                            >
                                {freq.charAt(0).toUpperCase() + freq.slice(1).replace('-', ' ')}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Start Date */}
                 <div>
                    <label className="text-sm font-medium text-gray-700 block mb-1.5 flex items-center gap-2">
                        <Calendar size={16}/> First delivery date
                    </label>
                    <Input 
                        type="date" 
                        value={startDate}
                        min={new Date(Date.now() + 86400000).toISOString().split('T')[0]} // Tomorrow
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>
                
                <div className="pt-4 border-t flex justify-end">
                    <Button onClick={handleSave} disabled={!quantity || parseInt(quantity) <= 0}>
                        Confirm Subscription
                    </Button>
                </div>
            </div>
        </Modal>
    );
};