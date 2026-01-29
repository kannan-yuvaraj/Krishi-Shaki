import React, { useState, useMemo } from 'react';
import { Card, Button, Input, Badge, Modal } from '../ui/Common';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { TrendingUp, Info, QrCode, Download, Share2, Check, X, ChevronDown, ShoppingCart, Bell, MessageSquare, RefreshCw } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { Land, Order, MarketplaceNotification } from '../../types';
import { MOCK_ORDERS, MOCK_NOTIFICATIONS, MOCK_SUBSCRIPTIONS } from '../../constants';
import { useLocalization } from '../../contexts/LocalizationContext';
import { AnimatePresence, motion } from 'framer-motion';
import { SubscriptionDashboard } from './SubscriptionDashboard';

// --- SUB-COMPONENT: Listing View ---
const ListingView: React.FC<{ lands: Land[] }> = ({ lands }) => {
  const [selectedLandId, setSelectedLandId] = useState(lands[0]?.id || '');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [showQR, setShowQR] = useState(false);

  const selectedLand = useMemo(() => lands.find(l => l.id === selectedLandId), [lands, selectedLandId]);

  const getEstimatedYield = (crop: string, acres: number): number => {
    const yieldPerAcre: { [key: string]: number } = { 'Paddy (Rice)': 2500, 'Coconut': 1200, 'Banana': 15000 };
    return Math.round(((yieldPerAcre[crop] || 2000) * acres) / 100) * 100;
  };

  const estimatedYieldPlaceholder = useMemo(() => selectedLand ? `e.g. ${getEstimatedYield(selectedLand.crop, selectedLand.sizeAcres)}` : 'e.g. 5000', [selectedLand]);

  const chartData = [{ day: 'Mon', local: 2200, msp: 1900, you: 2400 }, { day: 'Tue', local: 2250, msp: 1900, you: 2400 }, { day: 'Wed', local: 2180, msp: 1900, you: 2400 }, { day: 'Thu', local: 2300, msp: 1900, you: 2450 }, { day: 'Fri', local: 2350, msp: 1900, you: 2450 }];

  const handleGenerateQR = () => { if (price && quantity) setShowQR(true); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
      <Card className="lg:col-span-1 border-t-4 border-t-primary"><h3 className="text-xl font-bold text-primary mb-6 flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</span>List Produce</h3><div className="space-y-4"><div><label className="text-sm font-medium text-gray-700 block mb-1.5">Select Land</label><select className="px-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-fresh/50 bg-white w-full" value={selectedLandId} onChange={(e) => setSelectedLandId(e.target.value)}>{lands.map(l => <option key={l.id} value={l.id}>{l.name} - {l.crop}</option>)}</select></div><div className="grid grid-cols-2 gap-4"><div className="p-3 bg-gray-50 rounded-xl border border-gray-100"><span className="text-xs text-gray-500 block mb-1">Crop Type</span><span className="font-bold text-gray-800">{selectedLand?.crop || '-'}</span></div><div className="p-3 bg-gray-50 rounded-xl border border-gray-100"><span className="text-xs text-gray-500 block mb-1">Health Score</span><span className="font-bold text-fresh">{selectedLand?.healthScore || 0}%</span></div></div><Input label="Harvest Quantity (kg)" type="number" placeholder={estimatedYieldPlaceholder} value={quantity} onChange={(e) => setQuantity(e.target.value)} /><Input label="Price per Quintal (₹)" type="number" placeholder="e.g. 2400" value={price} onChange={(e) => setPrice(e.target.value)} />{Number(price) > 2600 && (<div className="p-3 bg-red-50 text-red-700 text-xs rounded-lg flex items-start gap-2"><Info size={14} className="mt-0.5 shrink-0" />Price is 15% above local average. May reduce buyer interest.</div>)}<div className="pt-4"><Button className="w-full py-3" disabled={!price || !quantity} onClick={handleGenerateQR}><QrCode size={18} /> Generate QR & List</Button></div></div></Card>
      <Card className="lg:col-span-1 border-t-4 border-t-ai bg-gradient-to-b from-white to-blue-50/30"><h3 className="text-xl font-bold text-ai mb-6 flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-ai text-white flex items-center justify-center text-sm">2</span>AI Market Intel</h3><div className="space-y-6"><div className="text-center p-4 bg-white rounded-2xl shadow-sm border border-blue-100"><span className="text-xs text-gray-500 uppercase tracking-wide">Recommended Price</span><div className="text-3xl font-bold text-gray-800 my-1">₹2,400 - ₹2,550</div><Badge variant="success" className="bg-green-100 text-green-700">High Demand</Badge></div><div className="space-y-3"><h4 className="text-sm font-semibold text-gray-700">AI Insights</h4><ul className="space-y-3"><li className="flex gap-3 text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-left-2 duration-500"><TrendingUp size={18} className="text-green-500 shrink-0" /><span>Selling in the next <strong>48 hours</strong> may increase profit by ~6% due to festival demand.</span></li><li className="flex gap-3 text-sm text-gray-600 bg-white p-3 rounded-xl border border-gray-100 shadow-sm animate-in fade-in slide-in-from-left-2 duration-700 delay-100"><Info size={18} className="text-ai shrink-0" /><span>Your crop quality is higher than <strong>74%</strong> of nearby listings. Premium pricing justified.</span></li></ul></div><div className="border-t border-gray-200 pt-4"><div className="flex justify-between text-xs text-gray-400 mb-2"><span>Compare with:</span><span>Source: Agmarknet</span></div><div className="flex gap-2"><button className="flex-1 py-1.5 px-3 rounded-lg bg-blue-100 text-blue-700 text-xs font-medium">Nearby Farmers</button><button className="flex-1 py-1.5 px-3 rounded-lg bg-gray-100 text-gray-600 text-xs font-medium hover:bg-gray-200">Govt MSP</button></div></div></div></Card>
      <Card className="lg:col-span-1 border-t-4 border-t-alert"><h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2"><span className="w-8 h-8 rounded-full bg-alert text-white flex items-center justify-center text-sm">3</span>Trends</h3><div className="h-64 w-full"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData}><XAxis dataKey="day" axisLine={false} tickLine={false} fontSize={12} tick={{fill: '#9CA3AF'}} /><YAxis axisLine={false} tickLine={false} fontSize={12} tick={{fill: '#9CA3AF'}} domain={[1500, 3000]} /><Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)'}} /><Legend verticalAlign="top" height={36} iconType="circle" /><Line type="monotone" dataKey="local" name="Local Avg" stroke="#94A3B8" strokeWidth={2} dot={false} /><Line type="monotone" dataKey="you" name="Your Price" stroke="#1B5E20" strokeWidth={3} activeDot={{r: 6}} /><Line type="monotone" dataKey="msp" name="MSP" stroke="#00B0FF" strokeDasharray="5 5" strokeWidth={2} dot={false} /></LineChart></ResponsiveContainer></div><div className="mt-4 p-4 bg-yellow-50 rounded-xl border border-yellow-100 text-xs text-yellow-800 leading-relaxed"><strong>Analyst Note:</strong> Local prices are slightly dipping. Locking in a buyer today is recommended over waiting for next week.</div></Card>
      <Modal isOpen={showQR} onClose={() => setShowQR(false)} title="Product QR Generated"><div className="flex flex-col items-center text-center"><div className="p-4 bg-white border-2 border-dashed border-gray-300 rounded-xl mb-4"><QRCodeCanvas value={`https://krishi-sakhi.web.app/product/${selectedLandId}`} size={200} /></div><h4 className="text-lg font-bold text-gray-800 mb-1">{selectedLand?.crop} - Premium Grade</h4><p className="text-gray-500 text-sm mb-6">Price: ₹{price}/quintal | Quantity: {quantity} kg</p><div className="flex gap-3 w-full"><Button variant="outline" className="flex-1"><Download size={18} /> Download</Button><Button className="flex-1"><Share2 size={18} /> Share Link</Button></div></div></Modal>
    </div>
  );
};

// --- SUB-COMPONENT: Orders View ---
// FIX: Define variants for framer-motion animations to fix prop type errors.
const collapseVariants = {
  open: { height: 'auto', opacity: 1 },
  closed: { height: 0, opacity: 0 },
};

const OrdersView: React.FC = () => {
  const { t } = useLocalization();
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const handleUpdateStatus = (orderId: string, status: 'approved' | 'rejected') => {
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status } : o));
    setExpandedOrderId(null);
  };
  
  const timeSince = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " years ago";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " months ago";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " days ago";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " hours ago";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " minutes ago";
    return "just now";
  }
  
  const statusConfig = {
    pending: { label: 'Pending', color: 'bg-yellow-500', badge: 'warning' },
    approved: { label: 'Approved', color: 'bg-green-500', badge: 'success' },
    rejected: { label: 'Rejected', color: 'bg-red-500', badge: 'danger' },
  };

  const NotificationItem: React.FC<{ notification: MarketplaceNotification }> = ({ notification }) => (
    <div className="flex items-start gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm">
      <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0 ${notification.type === 'order' ? 'bg-primary' : notification.type === 'subscription' ? 'bg-orange-500' : 'bg-ai'}`}>
        {notification.type === 'order' ? <ShoppingCart size={16} /> : notification.type === 'subscription' ? <RefreshCw size={16} /> : <Bell size={16} />}
      </div>
      <div>
        <p className="text-sm text-gray-700 leading-snug">{notification.message}</p>
        <p className="text-xs text-gray-400 mt-1">{timeSince(notification.timestamp)}</p>
      </div>
    </div>
  );

  const OrderItem: React.FC<{ order: Order }> = ({ order }) => {
    const isExpanded = expandedOrderId === order.id;
    const { label, badge } = statusConfig[order.status];

    return (
       <Card className="p-0 overflow-hidden transition-all duration-300">
        <div className="p-4 cursor-pointer hover:bg-gray-50 flex items-center gap-4" onClick={() => setExpandedOrderId(isExpanded ? null : order.id)}>
           <div className={`w-2 h-10 rounded-full ${statusConfig[order.status].color}`}></div>
           <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-4 items-center">
             <div><div className="text-xs text-gray-500">Customer</div><div className="font-bold text-gray-800">{order.customerName}</div></div>
             <div><div className="text-xs text-gray-500">Crop</div><div className="font-semibold text-gray-700">{order.crop}</div></div>
             <div><div className="text-xs text-gray-500">Quantity</div><div className="font-semibold text-gray-700">{order.quantityKg} kg</div></div>
             <div className="flex items-center justify-between">
                <Badge variant={badge as any}>{label}</Badge>
                <ChevronDown size={20} className={`text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
             </div>
           </div>
        </div>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              variants={collapseVariants}
              initial="closed"
              animate="open"
              exit="closed"
              transition={{ duration: 0.3, ease: 'easeInOut' }}
            >
              <div className="px-4 pb-4 pt-2 border-t border-gray-100">
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm mb-4">
                   <div><strong className="font-medium text-gray-500">Location:</strong> {order.customerLocation}</div>
                   <div><strong className="font-medium text-gray-500">Date:</strong> {new Date(order.timestamp).toLocaleString()}</div>
                   <div><strong className="font-medium text-gray-500">Order ID:</strong> {order.id}</div>
                 </div>
                 {order.notes && <div className="p-3 bg-yellow-50 border border-yellow-100 rounded-lg text-sm text-yellow-800 flex items-start gap-2 mb-4"><MessageSquare size={16} className="shrink-0 mt-0.5" /> <div><strong className="font-semibold">Customer Note:</strong> {order.notes}</div></div>}
                 {order.status === 'pending' && <div className="flex gap-3"><Button variant="danger" size="sm" className="flex-1" onClick={() => handleUpdateStatus(order.id, 'rejected')}><X size={16}/> {t('reject')}</Button><Button variant="secondary" size="sm" className="flex-1" onClick={() => handleUpdateStatus(order.id, 'approved')}><Check size={16}/> {t('approve')}</Button></div>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
       </Card>
    );
  };
  
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-300">
      <div className="lg:col-span-2">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Incoming Orders ({orders.filter(o => o.status === 'pending').length} pending)</h3>
        <div className="space-y-4">
           {orders.map(order => <OrderItem key={order.id} order={order} />)}
        </div>
      </div>
      <div>
        <h3 className="text-xl font-bold text-gray-800 mb-4">{t('notifications')}</h3>
        <div className="space-y-3">
          {MOCK_NOTIFICATIONS.map(n => <NotificationItem key={n.id} notification={n} />)}
        </div>
      </div>
    </div>
  );
};


// --- COMPONENT: Main Marketplace Page ---
export const Marketplace: React.FC<{ lands: Land[] }> = ({ lands }) => {
  const [activeTab, setActiveTab] = useState<'listing' | 'orders' | 'subscriptions'>('listing');
  const { t } = useLocalization();
  const pendingOrderCount = MOCK_ORDERS.filter(o => o.status === 'pending').length;
  const pendingSubscriptionCount = MOCK_SUBSCRIPTIONS.filter(s => s.status === 'pending approval').length;

  const tabs = [
    { id: 'listing', label: t('listingAndInsights') },
    { id: 'orders', label: t('ordersAndNotifications'), count: pendingOrderCount },
    { id: 'subscriptions', label: t('subscriptions'), count: pendingSubscriptionCount },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex gap-6" aria-label="Tabs">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`shrink-0 flex items-center gap-2 px-1 py-4 text-base font-semibold transition-colors ${
                activeTab === tab.id
                  ? 'border-b-2 border-primary text-primary'
                  : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              {tab.count > 0 && (
                <span className="px-2 py-0.5 text-xs font-bold text-white bg-red-500 rounded-full">{tab.count}</span>
              )}
            </button>
          ))}
        </nav>
      </div>

      <div>
        {activeTab === 'listing' && <ListingView lands={lands} />}
        {activeTab === 'orders' && <OrdersView />}
        {activeTab === 'subscriptions' && <SubscriptionDashboard />}
      </div>
    </div>
  );
};