import React, { useMemo, useState } from 'react';
import { Button, Card, Badge, Modal } from '../ui/Common';
import { ArrowLeft, ShoppingCart, Image as ImageIcon, Plus, Minus, Trash2 } from 'lucide-react';
import { CartItem, Land, FarmerProfile } from '../../types';
import { getPriceData } from '../../constants';

interface CartViewProps {
  onClose: () => void;
  cartItems: CartItem[];
  lands: Land[];
  farmers: FarmerProfile[];
  onUpdateQuantity: (landId: string, quantity: number) => void;
  onRemove: (landId: string) => void;
  onPlaceOrder: () => void;
  onClearCart: () => void;
}

const ConfirmationModal: React.FC<{ isOpen: boolean; onClose: () => void; onConfirm: () => void; title: string; message: string; }> = ({ isOpen, onClose, onConfirm, title, message }) => (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
        <p className="text-gray-600 mb-6">{message}</p>
        <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={onClose}>Cancel</Button>
            <Button variant="danger" onClick={onConfirm}>Clear Cart</Button>
        </div>
    </Modal>
);


export const CartView: React.FC<CartViewProps> = ({ onClose, cartItems, lands, farmers, onUpdateQuantity, onRemove, onPlaceOrder, onClearCart }) => {
    
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    const cartDetails = useMemo(() => {
        return cartItems.map(item => {
            const land = lands.find(l => l.id === item.landId);
            if (!land) return null;
            const farmer = farmers.find(f => f.id === land.farmerId);
            const priceData = getPriceData(land.crop);
            return {
                ...item,
                land,
                farmer,
                priceData,
                totalPrice: item.quantity * priceData.price
            };
        }).filter(Boolean);
    }, [cartItems, lands, farmers]);

    const subtotal = useMemo(() => {
        return cartDetails.reduce((sum, item) => sum + (item?.totalPrice || 0), 0);
    }, [cartDetails]);

    const handleClearConfirm = () => {
        onClearCart();
        setIsConfirmModalOpen(false);
    }

    return (
        <div className="h-full flex flex-col bg-gray-50">
            {/* Header */}
            <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="!p-2" onClick={onClose}>
                            <ArrowLeft size={20} />
                        </Button>
                        <h1 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <ShoppingCart size={20}/> My Cart
                        </h1>
                    </div>
                    {cartItems.length > 0 && (
                        <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" onClick={() => setIsConfirmModalOpen(true)}>
                            <Trash2 size={16} /> Clear Cart
                        </Button>
                    )}
                </div>
            </header>

            {/* Content */}
            {cartItems.length > 0 ? (
                <div className="flex-1 overflow-y-auto">
                    <div className="p-4 space-y-3">
                        {cartDetails.map(item => item && (
                            <Card key={item.landId} className="p-3 flex items-center gap-3">
                                <div className="w-16 h-16 bg-gray-100 rounded-lg shrink-0 flex items-center justify-center overflow-hidden">
                                    {item.land.imageUrl ? (
                                        <img src={item.land.imageUrl} alt={item.land.crop} className="w-full h-full object-cover" />
                                    ) : (
                                        <ImageIcon size={24} className="text-gray-300" />
                                    )}
                                </div>
                                <div className="flex-1">
                                    <p className="font-bold text-sm text-gray-800">{item.land.crop}</p>
                                    <p className="text-xs text-gray-500">from {item.farmer?.name}</p>
                                    <p className="text-xs font-bold text-primary mt-1">₹{item.priceData.price}/{item.priceData.unit}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                     <Button variant="outline" size="sm" className="!p-2 h-7 w-7" onClick={() => onUpdateQuantity(item.landId, item.quantity - 1)}><Minus size={14}/></Button>
                                     <span className="font-bold text-sm w-5 text-center">{item.quantity}</span>
                                     <Button variant="outline" size="sm" className="!p-2 h-7 w-7" onClick={() => onUpdateQuantity(item.landId, item.quantity + 1)}><Plus size={14}/></Button>
                                </div>
                                <Button variant="ghost" size="sm" className="!p-2 text-gray-400 hover:text-red-500" onClick={() => onRemove(item.landId)}><Trash2 size={16}/></Button>
                            </Card>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-4">
                    <ShoppingCart size={48} className="text-gray-300 mb-4"/>
                    <h2 className="font-bold text-xl text-gray-700">Your Cart is Empty</h2>
                    <p className="text-sm text-gray-500 mt-1">Add some fresh produce to get started.</p>
                </div>
            )}
            
            {/* Footer */}
            {cartItems.length > 0 && (
                <div className="p-4 bg-white border-t space-y-3">
                    <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-600">Subtotal</span>
                        <span className="font-bold text-2xl text-gray-800">₹{subtotal.toFixed(2)}</span>
                    </div>
                    <Button onClick={onPlaceOrder} className="w-full !py-3">
                        Place Order
                    </Button>
                </div>
            )}

            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                onClose={() => setIsConfirmModalOpen(false)}
                onConfirm={handleClearConfirm}
                title="Clear Cart"
                message="Are you sure you want to remove all items from your cart? This action cannot be undone."
            />
        </div>
    );
};