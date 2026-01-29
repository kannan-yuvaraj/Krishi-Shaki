import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, Search, Heart, ShoppingBag, User as UserIcon } from 'lucide-react';
import { ConsumerHomePage } from './ConsumerHomePage';
import { ConsumerSearchPage } from './ConsumerSearchPage';
import { ConsumerSubscriptionPage } from './ConsumerSubscriptionPage';
import { ConsumerOrdersPage } from './ConsumerOrdersPage';
import { ConsumerProfilePage } from './ConsumerProfilePage';
import { CropDetailsPage } from './CropDetailsPage';
import { MOCK_CONSUMER, MOCK_LANDS, MOCK_FARMERS, MOCK_CONSUMER_NOTIFICATIONS, getPriceData } from '../../constants';
import { AnimatePresence, motion } from 'framer-motion';
import { ConsumerProfile, Land, FarmerProfile, ConsumerNotification, CartItem, ConsumerOrder, ConsumerOrderItem } from '../../types';
import { ConsumerHeader } from './ConsumerHeader';
import { ConsumerNotificationsPage } from './ConsumerNotificationsPage';
import { FarmerProfilePublicPage } from './FarmerProfilePublicPage';
import { CartView } from './CartView';

type ActiveTab = 'home' | 'search' | 'subscriptions' | 'orders' | 'profile';

const initialOrders: ConsumerOrder[] = [
  {
    id: 'KS-ORD-1025',
    date: '2023-10-20',
    status: 'Delivered',
    items: [
        { landId: 'L-4-TOMATO-24', name: 'Tomato', qty: 2, unit: 'kg', pricePerUnit: 45, farmerName: 'Rajesh Kumar', imageUrl: MOCK_LANDS[3].imageUrl },
    ],
    total: 90,
  },
  {
    id: 'KS-ORD-1028',
    date: '2023-10-28',
    status: 'In Transit',
    items: [
        { landId: 'L-3-BANA-24', name: 'Banana', qty: 12, unit: 'pc', pricePerUnit: 10, farmerName: 'Sita Devi', imageUrl: MOCK_LANDS[2].imageUrl },
    ],
    total: 120,
  },
];

const BottomNav: React.FC<{ activeTab: ActiveTab; onTabChange: (tab: ActiveTab) => void }> = ({ activeTab, onTabChange }) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'search', icon: Search, label: 'Search' },
    { id: 'subscriptions', icon: Heart, label: 'Plans' },
    { id: 'orders', icon: ShoppingBag, label: 'Orders' },
    { id: 'profile', icon: UserIcon, label: 'Profile' },
  ];

  return (
    <nav className="absolute bottom-0 left-0 right-0 z-20 bg-white/80 backdrop-blur-md border-t border-gray-200 shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16">
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => onTabChange(item.id as ActiveTab)}
            className={`flex flex-col items-center justify-center gap-1 w-16 transition-colors duration-200 ${
              activeTab === item.id ? 'text-primary' : 'text-gray-500 hover:text-primary'
            }`}
          >
            <item.icon size={22} strokeWidth={activeTab === item.id ? 2.5 : 2} />
            <span className="text-[10px] font-semibold">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

const ConsumerApp: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [profile, setProfile] = useState<ConsumerProfile | null>(null);
  const [selectedLandId, setSelectedLandId] = useState<string | null>(null);
  const [selectedFarmerId, setSelectedFarmerId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<ConsumerNotification[]>(MOCK_CONSUMER_NOTIFICATIONS);
  const [showNotifications, setShowNotifications] = useState(false);
  
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<ConsumerOrder[]>(initialOrders);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Centralized data source for the consumer app
  const [lands] = useState<Land[]>(MOCK_LANDS);
  const [farmers] = useState<FarmerProfile[]>(MOCK_FARMERS);
  
  const unreadCount = useMemo(() => notifications.filter(n => !n.isRead).length, [notifications]);
  const cartItemCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);

  React.useEffect(() => {
    try {
      const saved = localStorage.getItem('krishi_consumer');
      if (saved) {
        setProfile(JSON.parse(saved));
      } else {
        setProfile(MOCK_CONSUMER);
      }
    } catch {
      setProfile(MOCK_CONSUMER);
    }
  }, []);
  
  const handleViewDetails = (landId: string) => {
    setSelectedLandId(landId);
    setSelectedFarmerId(null);
    setShowNotifications(false);
  };

  const handleViewFarmer = (farmerId: string) => {
    setSelectedFarmerId(farmerId);
    setSelectedLandId(null);
    setShowNotifications(false);
  };

  const handleBack = () => {
    setSelectedLandId(null);
    setSelectedFarmerId(null);
    setShowNotifications(false);
    setIsCartOpen(false);
  };
  
  const handleMarkOneRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, isRead: true } : n));
  };
  
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const handleLogout = () => {
    localStorage.removeItem('krishi_consumer');
    navigate('/');
  };

  // --- Cart Management ---
  const addToCart = (landId: string, quantity: number = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.landId === landId);
      if (existingItem) {
        return prevCart.map(item =>
          item.landId === landId
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prevCart, { landId, quantity }];
    });
  };

  const updateCartQuantity = (landId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(landId);
    } else {
      setCart(prevCart => prevCart.map(item =>
        item.landId === landId ? { ...item, quantity } : item
      ));
    }
  };
    
  const removeFromCart = (landId: string) => {
      setCart(prevCart => prevCart.filter(item => item.landId !== landId));
  };

  const clearCart = () => {
    setCart([]);
  };

  const placeOrder = () => {
      if (cart.length === 0) return;

      const orderItems: ConsumerOrderItem[] = cart.map((item): ConsumerOrderItem | null => {
        const land = lands.find(l => l.id === item.landId);
        if (!land) return null;
        const farmer = farmers.find(f => f.id === land.farmerId);
        const priceData = getPriceData(land.crop);

        return {
          landId: land.id,
          name: land.crop,
          qty: item.quantity,
          unit: priceData.unit,
          pricePerUnit: priceData.price,
          farmerName: farmer?.name || 'Unknown Farmer',
          imageUrl: land.imageUrl
        };
      }).filter((item): item is ConsumerOrderItem => item !== null);

      const total = orderItems.reduce((sum, item) => sum + (item.qty * item.pricePerUnit), 0);

      const newOrder: ConsumerOrder = {
        id: `KS-ORD-${Date.now().toString().slice(-4)}`,
        date: new Date().toISOString(),
        status: 'Processing',
        items: orderItems,
        total: total,
      };
      
      setOrders(prev => [newOrder, ...prev]);
      setCart([]);
      setIsCartOpen(false);
      setActiveTab('orders');
  };

  const renderContent = () => {
    if (!profile) return null;
    switch (activeTab) {
      case 'home': return <ConsumerHomePage key="home" profile={profile} onViewDetails={handleViewDetails} onViewFarmer={handleViewFarmer} lands={lands} farmers={farmers} onAddToCart={addToCart} />;
      case 'search': return <ConsumerSearchPage key="search" onViewDetails={handleViewDetails} onViewFarmer={handleViewFarmer} lands={lands} farmers={farmers} onAddToCart={addToCart} />;
      case 'subscriptions': return <ConsumerSubscriptionPage key="subscriptions" />;
      case 'orders': return <ConsumerOrdersPage key="orders" orders={orders} />;
      case 'profile': return <ConsumerProfilePage key="profile" profile={profile} onLogout={handleLogout} />;
      default: return <ConsumerHomePage key="default-home" profile={profile} onViewDetails={handleViewDetails} onViewFarmer={handleViewFarmer} lands={lands} farmers={farmers} onAddToCart={addToCart} />;
    }
  };

  const selectedLand = selectedLandId ? lands.find(l => l.id === selectedLandId) : null;
  const selectedFarmerForDetails = selectedLand ? farmers.find(f => f.id === selectedLand.farmerId) : null;

  const selectedFarmerForProfile = selectedFarmerId ? farmers.find(f => f.id === selectedFarmerId) : null;
  const landsForSelectedFarmer = selectedFarmerForProfile ? lands.filter(l => l.farmerId === selectedFarmerForProfile.id) : [];


  if (!profile) {
    return <div className="min-h-screen bg-bg flex items-center justify-center">Loading...</div>;
  }

  const isDetailsViewActive = !!selectedLandId || showNotifications || !!selectedFarmerId || isCartOpen;

  return (
    <div className="min-h-screen bg-bg font-sans text-dark max-w-md mx-auto flex flex-col shadow-2xl relative">
      <ConsumerHeader 
        profile={profile} 
        unreadCount={unreadCount}
        cartItemCount={cartItemCount}
        onNotificationsClick={() => setShowNotifications(true)}
        onCartClick={() => setIsCartOpen(true)}
      />
      <main className="flex-1 overflow-y-auto pb-20">
        <AnimatePresence mode="wait">
          {selectedLand && selectedFarmerForDetails ? (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute top-0 left-0 w-full h-full bg-bg z-30"
            >
              <CropDetailsPage land={selectedLand} farmer={selectedFarmerForDetails} onBack={handleBack} onViewFarmer={handleViewFarmer} onAddToCart={addToCart} />
            </motion.div>
          ) : selectedFarmerForProfile ? (
            <motion.div
              key="farmer-profile"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute top-0 left-0 w-full h-full bg-bg z-30"
            >
              <FarmerProfilePublicPage 
                farmer={selectedFarmerForProfile}
                lands={landsForSelectedFarmer}
                onBack={handleBack}
                onViewProduct={handleViewDetails}
              />
            </motion.div>
          ) : showNotifications ? (
            <motion.div
              key="notifications"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute top-0 left-0 w-full h-full bg-bg z-30"
            >
              <ConsumerNotificationsPage 
                notifications={notifications} 
                onBack={handleBack}
                onMarkOneRead={handleMarkOneRead}
                onMarkAllRead={handleMarkAllRead}
              />
            </motion.div>
          ) : isCartOpen ? (
             <motion.div
              key="cart"
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="absolute top-0 left-0 w-full h-full bg-bg z-30"
            >
              <CartView
                onClose={handleBack}
                cartItems={cart}
                lands={lands}
                farmers={farmers}
                onUpdateQuantity={updateCartQuantity}
                onRemove={removeFromCart}
                onPlaceOrder={placeOrder}
                onClearCart={clearCart}
              />
            </motion.div>
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      {!isDetailsViewActive && <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />}
    </div>
  );
};

export default ConsumerApp;