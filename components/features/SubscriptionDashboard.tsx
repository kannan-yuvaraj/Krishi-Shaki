import React, { useState, useMemo } from 'react';
import { Card, Button, Badge, Modal } from '../ui/Common';
import { Subscription, SubscriptionStatus } from '../../types';
import { MOCK_SUBSCRIPTIONS } from '../../constants';
import { BarChart, Check, ClipboardList, Clock, Pause, Play, ShoppingBag, Trash2, TrendingUp, X, Calendar, User, Info, MapPin } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// --- Reusable Confirmation Modal ---
interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText: string;
  variant: 'danger' | 'warning' | 'primary';
}
const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message, confirmText, variant }) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="text-gray-600 mb-6">{message}</p>
      <div className="flex justify-end gap-3">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button variant={variant} onClick={onConfirm}>{confirmText}</Button>
      </div>
    </Modal>
  );
};

// --- Helper Functions & Components ---
// FIX: Add an explicit return type to ensure the 'badge' property is correctly typed for the Badge component's variant prop.
const getStatusConfig = (status: SubscriptionStatus): { badge: 'success' | 'warning' | 'danger' | 'info' | 'neutral', icon: React.ReactElement, text: string } => {
    switch (status) {
        case 'active': return { badge: 'success', icon: <Check size={14} />, text: 'Active' };
        case 'paused': return { badge: 'neutral', icon: <Pause size={14} />, text: 'Paused' };
        case 'pending approval': return { badge: 'warning', icon: <Clock size={14} />, text: 'Pending Approval' };
        case 'cancelled': return { badge: 'danger', icon: <X size={14} />, text: 'Cancelled' };
        default: return { badge: 'neutral', icon: <Info size={14} />, text: 'Unknown' };
    }
};

const CropIcon: React.FC<{ crop: string }> = ({ crop }) => {
    // In a real app, you might have a mapping of crop names to specific icons
    const normalized = crop.toLowerCase();
    if (normalized.includes('tomato')) return <span title={crop}>🍅</span>;
    if (normalized.includes('rice')) return <span title={crop}>🍚</span>;
    if (normalized.includes('coconut')) return <span title={crop}>🥥</span>;
    if (normalized.includes('banana')) return <span title={crop}>🍌</span>;
    return <span title={crop}>🌱</span>;
};

// --- Main Dashboard Component ---
export const SubscriptionDashboard: React.FC = () => {
    const [subscriptions, setSubscriptions] = useState<Subscription[]>(MOCK_SUBSCRIPTIONS);
    const [modalState, setModalState] = useState<{
        isOpen: boolean;
        action?: 'approve' | 'pause' | 'resume' | 'cancel';
        subscriptionId?: string;
    }>({ isOpen: false });

    // --- Data Calculation for Summary Cards ---
    const summary = useMemo(() => {
        const active = subscriptions.filter(s => s.status === 'active');
        const monthlyCommitment = active.reduce((total, sub) => {
            const monthlyMultiplier = sub.frequency === 'weekly' ? 4 : sub.frequency === 'bi-weekly' ? 2 : 1;
            const subTotal = sub.items.reduce((itemSum, item) => itemSum + item.quantityKg, 0);
            return total + (subTotal * monthlyMultiplier);
        }, 0);
        
        const today = new Date();
        const nextWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7);
        const upcomingDeliveries = active.filter(s => {
            const nextDeliveryDate = new Date(s.nextDelivery);
            return nextDeliveryDate >= today && nextDeliveryDate <= nextWeek;
        }).length;

        return {
            activeCount: active.length,
            monthlyCommitment,
            upcomingDeliveries,
            pausedCount: subscriptions.filter(s => s.status === 'paused' || s.status === 'cancelled').length,
        };
    }, [subscriptions]);
    
    // --- Mock Harvest Planning Data ---
    const harvestPlan = useMemo(() => {
        const commitments: { [key: string]: number } = {};
        subscriptions.filter(s => s.status === 'active').forEach(sub => {
            const monthlyMultiplier = sub.frequency === 'weekly' ? 4 : sub.frequency === 'bi-weekly' ? 2 : 1;
            sub.items.forEach(item => {
                commitments[item.crop] = (commitments[item.crop] || 0) + (item.quantityKg * monthlyMultiplier);
            });
        });
        
        const mockHarvest: { [key: string]: number } = { 'Tomato': 100, 'Banana': 80, 'Paddy (Rice)': 1000, 'Coconut': 150 };
        
        return Object.keys(commitments).map(crop => {
            const committed = commitments[crop];
            const harvest = mockHarvest[crop] || 0;
            const ratio = harvest > 0 ? committed / harvest : 2; // If no harvest, it's a high risk
            let risk: 'low' | 'medium' | 'high' = 'low';
            if (ratio > 0.9) risk = 'high';
            else if (ratio > 0.7) risk = 'medium';
            
            return { crop, committed, harvest, risk };
        });
    }, [subscriptions]);
    
    // --- Action Handlers ---
    const handleAction = (action: 'approve' | 'pause' | 'resume' | 'cancel', subscriptionId: string) => {
        setModalState({ isOpen: true, action, subscriptionId });
    };

    const handleConfirmAction = () => {
        const { action, subscriptionId } = modalState;
        if (!action || !subscriptionId) return;

        let newStatus: SubscriptionStatus | undefined;
        switch (action) {
            case 'approve': newStatus = 'active'; break;
            case 'pause': newStatus = 'paused'; break;
            case 'resume': newStatus = 'active'; break;
            case 'cancel': newStatus = 'cancelled'; break;
        }

        if (newStatus) {
            setSubscriptions(subs => subs.map(s => s.id === subscriptionId ? { ...s, status: newStatus! } : s));
        }
        setModalState({ isOpen: false });
    };

    const getModalDetails = () => {
        switch (modalState.action) {
            case 'approve': return { title: 'Approve Subscription', message: 'Are you sure you want to approve this subscription? This will make it active.', confirmText: 'Approve', variant: 'primary' as const };
            case 'pause': return { title: 'Pause Subscription', message: 'This will temporarily stop deliveries. You can resume it later.', confirmText: 'Pause', variant: 'warning' as const };
            case 'resume': return { title: 'Resume Subscription', message: 'This will restart deliveries for this subscription.', confirmText: 'Resume', variant: 'primary' as const };
            case 'cancel': return { title: 'Cancel Subscription', message: 'This action is permanent and cannot be undone.', confirmText: 'Cancel', variant: 'danger' as const };
            default: return { title: '', message: '', confirmText: '', variant: 'primary' as const };
        }
    };
    
    const pendingApprovalSub = subscriptions.find(s => s.status === 'pending approval');

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                <Card className="flex items-center gap-4 p-4"><div className="p-3 bg-soft rounded-full"><ClipboardList size={24} className="text-primary"/></div><div><p className="font-bold text-2xl text-gray-800">{summary.activeCount}</p><p className="text-sm text-gray-500">Active Subscriptions</p></div></Card>
                <Card className="flex items-center gap-4 p-4"><div className="p-3 bg-soft rounded-full"><ShoppingBag size={24} className="text-primary"/></div><div><p className="font-bold text-2xl text-gray-800">{summary.monthlyCommitment}<span className="text-base font-normal"> kg</span></p><p className="text-sm text-gray-500">Monthly Commitment</p></div></Card>
                <Card className="flex items-center gap-4 p-4"><div className="p-3 bg-soft rounded-full"><Calendar size={24} className="text-primary"/></div><div><p className="font-bold text-2xl text-gray-800">{summary.upcomingDeliveries}</p><p className="text-sm text-gray-500">Deliveries This Week</p></div></Card>
                <Card className="flex items-center gap-4 p-4"><div className="p-3 bg-soft rounded-full"><Pause size={24} className="text-primary"/></div><div><p className="font-bold text-2xl text-gray-800">{summary.pausedCount}</p><p className="text-sm text-gray-500">Paused / Inactive</p></div></Card>
            </div>
            
            {/* Inline Alerts */}
            {pendingApprovalSub && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Info size={20} className="text-yellow-700" />
                        <p className="text-sm font-medium text-yellow-800">New subscription request from <span className="font-bold">{pendingApprovalSub.consumerName}</span> is pending your approval.</p>
                    </div>
                    <Button size="sm" onClick={() => document.getElementById(`sub-${pendingApprovalSub.id}`)?.scrollIntoView({ behavior: 'smooth' })}>View</Button>
                </div>
            )}
            
            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                {/* Subscription List */}
                <div className="lg:col-span-2 space-y-4">
                    {subscriptions.map(sub => {
                        const status = getStatusConfig(sub.status);
                        return (
                            <Card key={sub.id} id={`sub-${sub.id}`} className="p-4 transition-all hover:shadow-lg">
                                <div className="flex flex-col sm:flex-row gap-4">
                                    {/* Left Details */}
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <h3 className="font-bold text-lg text-gray-800">{sub.consumerName}</h3>
                                                <p className="text-xs text-gray-500 flex items-center gap-1"><MapPin size={12}/>{sub.consumerLocation}</p>
                                            </div>
                                            <Badge variant={status.badge} className="flex items-center gap-1.5">{status.icon} {status.text}</Badge>
                                        </div>
                                        <div className="flex items-center gap-2 mb-3 text-sm">{sub.items.map(item => <div key={item.crop} className="flex items-center gap-1 p-1.5 bg-gray-50 rounded-md border text-xs"><CropIcon crop={item.crop}/> {item.quantityKg}kg</div>)}</div>
                                        <div className="grid grid-cols-2 gap-3 text-xs text-gray-600">
                                            <div><strong>Frequency:</strong> <span className="font-medium capitalize">{sub.frequency}</span></div>
                                            <div><strong>Next Delivery:</strong> <span className="font-medium">{new Date(sub.nextDelivery + 'T00:00:00').toLocaleDateString()}</span></div>
                                        </div>
                                    </div>
                                    {/* Action Buttons */}
                                    <div className="flex sm:flex-col justify-end gap-2 shrink-0 border-t sm:border-t-0 sm:border-l pt-3 sm:pt-0 sm:pl-3">
                                        {sub.status === 'pending approval' && <Button size="sm" variant="secondary" onClick={() => handleAction('approve', sub.id)}><Check size={14}/> Approve</Button>}
                                        {sub.status === 'active' && <Button size="sm" variant="outline" onClick={() => handleAction('pause', sub.id)}><Pause size={14}/> Pause</Button>}
                                        {sub.status === 'paused' && <Button size="sm" variant="secondary" onClick={() => handleAction('resume', sub.id)}><Play size={14}/> Resume</Button>}
                                        {sub.status !== 'cancelled' && <Button size="sm" variant="danger" onClick={() => handleAction('cancel', sub.id)}><Trash2 size={14}/> Cancel</Button>}
                                    </div>
                                </div>
                            </Card>
                        )
                    })}
                </div>

                {/* Harvest Planning Panel */}
                <div className="lg:col-span-1">
                    <Card className="sticky top-24">
                        <h3 className="font-bold text-lg text-gray-800 flex items-center gap-2 mb-4"><BarChart size={20} className="text-primary"/> Harvest Planning Summary</h3>
                        <p className="text-xs text-gray-500 mb-4 -mt-3">Monthly committed quantities vs. expected harvest.</p>
                        <div className="space-y-3">
                            {harvestPlan.map(item => {
                                const riskColor = { low: 'bg-green-500', medium: 'bg-yellow-500', high: 'bg-red-500' };
                                const riskBg = { low: 'bg-green-100', medium: 'bg-yellow-100', high: 'bg-red-100' };
                                const percent = item.harvest > 0 ? (item.committed / item.harvest * 100) : 100;

                                return (
                                    <div key={item.crop}>
                                        <div className="flex justify-between items-center text-sm mb-1">
                                            <span className="font-semibold text-gray-700">{item.crop}</span>
                                            <span className="text-xs text-gray-500">{item.committed}kg / {item.harvest}kg</span>
                                        </div>
                                        <div className={`w-full h-3 rounded-full ${riskBg[item.risk]}`}>
                                            <div className={`h-3 rounded-full ${riskColor[item.risk]}`} style={{ width: `${Math.min(percent, 100)}%` }}></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </Card>
                </div>
            </div>

            <ConfirmationModal 
                isOpen={modalState.isOpen}
                onClose={() => setModalState({ isOpen: false })}
                onConfirm={handleConfirmAction}
                {...getModalDetails()}
            />
        </div>
    );
};