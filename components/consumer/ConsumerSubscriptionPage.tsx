import React, { useState, useMemo } from 'react';
import { Card, Button, Badge, Modal } from '../ui/Common';
import { Heart, CheckCircle, Box, Edit, Info, Pause, Play, X, Clock, Calendar } from 'lucide-react';
import { MOCK_SUBSCRIPTIONS, MOCK_LANDS, MOCK_FARMERS, MOCK_CONSUMER } from '../../constants';
import { Subscription, SubscriptionStatus, Land, FarmerProfile } from '../../types';
import { SubscriptionSetupModal } from './SubscriptionSetupModal';

// --- Reusable Confirmation Modal ---
const ConfirmationModal: React.FC<{ isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; }> = ({ isOpen, onClose, onConfirm, title, message }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="danger" onClick={onConfirm}>Confirm</Button>
        </div>
    </Modal>
);

// --- Get Status Config Helper ---
const getStatusConfig = (status: SubscriptionStatus) => {
    switch (status) {
        case 'active': return { badge: 'success' as const, icon: <CheckCircle size={14} />, text: 'Active' };
        case 'paused': return { badge: 'neutral' as const, icon: <Pause size={14} />, text: 'Paused' };
        case 'pending approval': return { badge: 'warning' as const, icon: <Clock size={14} />, text: 'Pending' };
        case 'cancelled': return { badge: 'danger' as const, icon: <X size={14} />, text: 'Cancelled' };
        default: return { badge: 'neutral' as const, icon: <Info size={14} />, text: 'Unknown' };
    }
};

// --- Main Page Component ---
export const ConsumerSubscriptionPage: React.FC = () => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>(MOCK_SUBSCRIPTIONS);
    const [modal, setModal] = useState<'setup' | 'cancel' | null>(null);
    const [selectedSub, setSelectedSub] = useState<Subscription | null>(null);
    const [selectedLand, setSelectedLand] = useState<Land | null>(null);
    
    const mySubscriptions = useMemo(() => {
        return subscriptions.filter(s => s.consumerId === MOCK_CONSUMER.id);
    }, [subscriptions]);

    const availableSubscriptions = useMemo(() => {
        // Simple logic: show all unique crops from lands
        const uniqueCrops = MOCK_LANDS.reduce((acc, land) => {
            if (!acc.find(item => item.crop === land.crop)) {
                const farmer = MOCK_FARMERS.find(f => f.id === land.farmerId);
                if (farmer) acc.push({ ...land, farmerName: farmer.name });
            }
            return acc;
        }, [] as (Land & { farmerName: string })[]);
        return uniqueCrops;
    }, []);

    const handleAction = (action: 'pause' | 'resume' | 'cancel', subId: string) => {
        if (action === 'cancel') {
            setSelectedSub(subscriptions.find(s => s.id === subId) || null);
            setModal('cancel');
        } else {
            const newStatus = action === 'pause' ? 'paused' : 'active';
            setSubscriptions(subs => subs.map(s => s.id === subId ? { ...s, status: newStatus } : s));
        }
    };

    const handleConfirmCancel = () => {
        if (selectedSub) {
            setSubscriptions(subs => subs.map(s => s.id === selectedSub.id ? { ...s, status: 'cancelled' } : s));
        }
        setModal(null);
        setSelectedSub(null);
    };
    
    const handleStartSubscription = (land: Land) => {
        setSelectedLand(land);
        setModal('setup');
    };
    
    const handleSaveSubscription = (newSub: Omit<Subscription, 'id' | 'consumerId' | 'consumerName' | 'consumerLocation' | 'status' | 'type'>) => {
        const fullNewSub: Subscription = {
            id: `SUB-${Date.now()}`,
            consumerId: MOCK_CONSUMER.id,
            consumerName: MOCK_CONSUMER.name,
            consumerLocation: MOCK_CONSUMER.location,
            status: 'pending approval',
            type: 'Custom Crop Subscription',
            ...newSub
        };
        setSubscriptions(prev => [fullNewSub, ...prev]);
        setModal(null);
        setSelectedLand(null);
    };

    return (
        <div className="p-4 space-y-8">
            <div className="text-center">
                <Heart size={32} className="mx-auto text-primary mb-2" />
                <h1 className="text-2xl font-bold text-gray-800">My Subscriptions</h1>
                <p className="text-gray-600 mt-1">Manage your recurring deliveries.</p>
            </div>

            {/* My Subscriptions Section */}
            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-3">My Active Plans</h3>
                <div className="space-y-4">
                    {mySubscriptions.length > 0 ? mySubscriptions.map(sub => {
                        const status = getStatusConfig(sub.status);
                        return (
                            <Card key={sub.id} className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h4 className="font-bold text-gray-800">{sub.items.map(i => `${i.quantityKg}kg ${i.crop}`).join(', ')}</h4>
                                        <p className="text-xs text-gray-500 capitalize">{sub.frequency} Delivery</p>
                                    </div>
                                    <Badge variant={status.badge} className="flex items-center gap-1.5">{status.icon} {status.text}</Badge>
                                </div>
                                <div className="text-sm text-gray-600 mb-4 flex items-center gap-2">
                                    <Calendar size={14}/> Next delivery on {new Date(sub.nextDelivery + 'T00:00:00').toLocaleDateString()}
                                </div>
                                {sub.status !== 'cancelled' && (
                                <div className="flex gap-2">
                                    {sub.status === 'active' && <Button size="sm" variant="outline" className="flex-1" onClick={() => handleAction('pause', sub.id)}><Pause size={14}/> Pause</Button>}
                                    {sub.status === 'paused' && <Button size="sm" variant="secondary" className="flex-1" onClick={() => handleAction('resume', sub.id)}><Play size={14}/> Resume</Button>}
                                    <Button size="sm" variant="danger" className="flex-1" onClick={() => handleAction('cancel', sub.id)}><X size={14}/> Cancel</Button>
                                </div>
                                )}
                            </Card>
                        )
                    }) : (
                        <Card className="text-center text-gray-500 py-8 border-dashed">
                            You don't have any active subscriptions yet.
                        </Card>
                    )}
                </div>
            </div>

            {/* Available Subscriptions Section */}
            <div>
                 <h3 className="text-lg font-bold text-gray-800 mb-3">Available to Subscribe</h3>
                 <div className="grid grid-cols-2 gap-4">
                    {availableSubscriptions.map(land => (
                        <Card key={land.id} className="p-3 flex flex-col items-center text-center">
                            <div className="w-full h-20 bg-gray-100 rounded-lg mb-2"></div>
                            <h4 className="font-bold text-base text-gray-800">{land.crop}</h4>
                            <p className="text-xs text-gray-500 mb-3">from {land.farmerName}</p>
                            <Button size="sm" variant="primary" className="w-full mt-auto" onClick={() => handleStartSubscription(land)}>Subscribe</Button>
                        </Card>
                    ))}
                 </div>
            </div>

            {selectedLand && (
              <SubscriptionSetupModal
                isOpen={modal === 'setup'}
                onClose={() => setModal(null)}
                land={selectedLand}
                onSave={handleSaveSubscription}
              />
            )}

            <ConfirmationModal 
                isOpen={modal === 'cancel'}
                onClose={() => setModal(null)}
                onConfirm={handleConfirmCancel}
                title="Cancel Subscription"
                message={`Are you sure you want to cancel your subscription for ${selectedSub?.items.map(i => i.crop).join(', ')}? This action cannot be undone.`}
            />
        </div>
    );
};