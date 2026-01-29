import React, { useMemo } from 'react';
import { ConsumerNotification } from '../../types';
import { Button } from '../ui/Common';
import { ArrowLeft, Bell, ShoppingBag, Truck, Heart, Tag, CheckCheck } from 'lucide-react';

interface ConsumerNotificationsPageProps {
  notifications: ConsumerNotification[];
  onBack: () => void;
  onMarkOneRead: (id: string) => void;
  onMarkAllRead: () => void;
}

const getNotificationIcon = (type: ConsumerNotification['type']) => {
  const iconProps = { size: 20, className: 'text-white' };
  switch (type) {
    case 'order': return <div className="p-2 bg-blue-500 rounded-full"><ShoppingBag {...iconProps} /></div>;
    case 'delivery': return <div className="p-2 bg-green-500 rounded-full"><Truck {...iconProps} /></div>;
    case 'subscription': return <div className="p-2 bg-orange-500 rounded-full"><Heart {...iconProps} /></div>;
    case 'promo': return <div className="p-2 bg-purple-500 rounded-full"><Tag {...iconProps} /></div>;
    default: return <div className="p-2 bg-gray-500 rounded-full"><Bell {...iconProps} /></div>;
  }
};

const timeSince = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + "y";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + "mo";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + "d";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + "h";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + "m";
    return "now";
};


export const ConsumerNotificationsPage: React.FC<ConsumerNotificationsPageProps> = ({ notifications, onBack, onMarkOneRead, onMarkAllRead }) => {
    
    const groupedNotifications = useMemo(() => {
        const groups: { [key: string]: ConsumerNotification[] } = {
            'Today': [],
            'This Week': [],
            'Older': []
        };

        const today = new Date();
        const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        const startOfWeek = new Date(startOfToday);
        startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

        notifications.forEach(n => {
            const date = new Date(n.timestamp);
            if (date >= startOfToday) {
                groups['Today'].push(n);
            } else if (date >= startOfWeek) {
                groups['This Week'].push(n);
            } else {
                groups['Older'].push(n);
            }
        });

        return groups;
    }, [notifications]);

    return (
        <div className="h-full flex flex-col">
            {/* Sticky Header */}
            <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md p-4 border-b border-gray-200">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" className="!p-2" onClick={onBack}>
                            <ArrowLeft size={20} />
                        </Button>
                        <h1 className="text-xl font-bold text-gray-800">Notifications</h1>
                    </div>
                    <Button variant="ghost" size="sm" onClick={onMarkAllRead}>
                        <CheckCheck size={16} /> Mark all read
                    </Button>
                </div>
            </header>
            
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto bg-gray-50/50">
                {notifications.length > 0 ? (
                    Object.entries(groupedNotifications).map(([group, notifs]) => (
                        notifs.length > 0 && (
                            <div key={group} className="p-4">
                                <h2 className="text-sm font-bold text-gray-500 uppercase mb-2 px-2">{group}</h2>
                                <div className="space-y-2">
                                    {notifs.map(n => (
                                        <div 
                                            key={n.id} 
                                            onClick={() => !n.isRead && onMarkOneRead(n.id)}
                                            className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                                                n.isRead ? 'bg-white' : 'bg-blue-50 hover:bg-blue-100/60'
                                            }`}
                                        >
                                            <div className="relative mt-1">
                                                {getNotificationIcon(n.type)}
                                                {!n.isRead && <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-blue-500 rounded-full border-2 border-blue-50"></div>}
                                            </div>
                                            <div className="flex-1">
                                                <div className="flex justify-between items-start">
                                                    <h3 className="font-bold text-sm text-gray-800">{n.title}</h3>
                                                    <p className="text-xs text-gray-400 font-medium">{timeSince(n.timestamp)}</p>
                                                </div>
                                                <p className="text-sm text-gray-600 mt-0.5">{n.message}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )
                    ))
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-gray-400 p-4">
                        <Bell size={48} className="mb-4 text-gray-300" />
                        <h2 className="text-xl font-bold text-gray-500">No Notifications Yet</h2>
                        <p className="mt-2 text-sm">Updates about your orders and subscriptions will appear here.</p>
                    </div>
                )}
            </div>
        </div>
    );
};