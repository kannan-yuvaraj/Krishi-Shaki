import React, { useState } from 'react';
import { Card, Button, Badge } from '../ui/Common';
import { ShoppingBag, RefreshCw, FileText, Image as ImageIcon } from 'lucide-react';
import { ConsumerOrder } from '../../types';

const OrderCard: React.FC<{ order: ConsumerOrder }> = ({ order }) => {
  const getStatusBadge = (status: ConsumerOrder['status']) => {
    switch(status) {
      case 'Delivered': return <Badge variant="success">Delivered</Badge>;
      case 'In Transit': return <Badge variant="info">In Transit</Badge>;
      case 'Cancelled': return <Badge variant="danger">Cancelled</Badge>;
      case 'Processing': return <Badge variant="warning">Processing</Badge>;
    }
  };

  return (
    <Card className="p-4">
      <div className="flex justify-between items-start">
        <div>
          <p className="font-bold text-gray-800">Order #{order.id}</p>
          <p className="text-xs text-gray-500">{new Date(order.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        {getStatusBadge(order.status)}
      </div>
      <div className="border-t my-3"></div>
      
      <div className="space-y-3">
        {order.items.map(item => (
            <div key={item.landId} className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center overflow-hidden">
                    {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                    ) : (
                        <ImageIcon size={20} className="text-gray-300" />
                    )}
                </div>
                <div className="flex-1 text-sm">
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <p className="text-xs text-gray-500">from {item.farmerName}</p>
                </div>
                <div className="text-right text-sm">
                    <p className="font-semibold text-gray-700">{item.qty} {item.unit}</p>
                    <p className="text-xs text-gray-500">x ₹{item.pricePerUnit}</p>
                </div>
            </div>
        ))}
      </div>

       <div className="border-t my-3"></div>
       <div className="flex justify-between items-center">
            <p className="text-sm font-semibold text-gray-600">Total</p>
            <p className="font-bold text-lg text-gray-800">₹{order.total.toFixed(2)}</p>
       </div>
       
       {(order.status === 'Delivered' || order.status === 'Cancelled') && (
            <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" className="flex-1"><RefreshCw size={14}/> Reorder</Button>
                <Button variant="ghost" size="sm" className="flex-1"><FileText size={14}/> View Invoice</Button>
            </div>
       )}
    </Card>
  );
};


export const ConsumerOrdersPage: React.FC<{ orders: ConsumerOrder[] }> = ({ orders }) => {
    const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');

    const activeOrders = orders.filter(o => o.status === 'In Transit' || o.status === 'Processing');
    const pastOrders = orders.filter(o => o.status === 'Delivered' || o.status === 'Cancelled');

    return (
        <div className="p-4 space-y-4">
            <div className="text-center">
                <ShoppingBag size={32} className="mx-auto text-primary mb-2" />
                <h1 className="text-2xl font-bold text-gray-800">My Orders</h1>
                <p className="text-gray-600 mt-1">Track active orders and view past purchases.</p>
            </div>

            <div className="flex bg-gray-100 p-1 rounded-xl">
                <button
                    onClick={() => setActiveTab('active')}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'active' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
                >
                    Active ({activeOrders.length})
                </button>
                 <button
                    onClick={() => setActiveTab('past')}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'past' ? 'bg-white text-primary shadow-sm' : 'text-gray-500'}`}
                >
                    Past Orders
                </button>
            </div>

            <div className="space-y-4">
                {activeTab === 'active' && activeOrders.length > 0 ? (
                    activeOrders.map(order => <OrderCard key={order.id} order={order} />)
                ) : activeTab === 'active' ? (
                    <Card className="text-center text-gray-500 py-8 border-dashed">No active orders.</Card>
                ) : null}

                {activeTab === 'past' && pastOrders.length > 0 ? (
                    pastOrders.map(order => <OrderCard key={order.id} order={order} />)
                ) : activeTab === 'past' ? (
                    <Card className="text-center text-gray-500 py-8 border-dashed">No past orders.</Card>
                ) : null}
            </div>
        </div>
    );
};