import React, { useState, useMemo } from 'react';
import { Activity, ActivityStatus, ActivityType } from '../../types';
import { Card, Button, Input, Modal } from '../ui/Common';
import { 
  CheckCircle, Search, Plus, Sprout, Droplets, Bug, Camera, Store, BookOpen, 
  AlertTriangle, Clock, ChevronLeft, ChevronRight, Calendar, Zap
} from 'lucide-react';
import { MOCK_ACTIVITIES } from '../../constants';
import { PestMapView } from './PestMapView';
import { IrrigationLog } from './IrrigationLog';
import { IrrigationCalculator } from './IrrigationCalculator';
import { useHonorScore } from '../../contexts/HonorScoreContext';

// --- HELPERS ---

const getActivityIcon = (type: ActivityType, size = 18) => {
  const icons = {
    planting: <Sprout size={size} />,
    fertilizer: <Sprout size={size} />,
    pesticide: <Bug size={size} />,
    irrigation: <Droplets size={size} />,
    scan: <Camera size={size} />,
    market: <Store size={size} />,
    sales: <Store size={size} />,
    scheme: <BookOpen size={size} />,
    alert: <AlertTriangle size={size} />,
    general: <Clock size={size} />,
  };
  return icons[type] || <Clock size={size} />;
};

const getActivityColor = (type: ActivityType) => {
  const colors = {
    planting: 'bg-green-500',
    fertilizer: 'bg-yellow-500',
    pesticide: 'bg-red-500',
    irrigation: 'bg-blue-500',
    scan: 'bg-purple-500',
    market: 'bg-teal-500',
    sales: 'bg-teal-500',
    scheme: 'bg-indigo-500',
    alert: 'bg-orange-500',
    general: 'bg-gray-500',
  };
  return colors[type] || 'bg-gray-500';
};

// --- COMPONENT ---

export const ActivityPage: React.FC = () => {
  const [activities, setActivities] = useState<Activity[]>(MOCK_ACTIVITIES);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<ActivityType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<ActivityStatus | 'all'>('all');
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [viewedDate, setViewedDate] = useState<string | null>(null);
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [activeView, setActiveView] = useState<'calendar' | 'irrigationLog' | 'irrigationCalculator' | 'pestMap'>('calendar');
  const { logActivity } = useHonorScore();
  
  // Memoize filtered activities for performance
  const filteredActivities = useMemo(() => {
    return activities.filter(act => {
      const matchesSearch = act.label.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            act.details?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesType = filterType === 'all' || act.type === filterType;
      const matchesStatus = filterStatus === 'all' || act.status === filterStatus;
      return matchesSearch && matchesType && matchesStatus;
    });
  }, [activities, searchQuery, filterType, filterStatus]);

  // Memoize grouped activities
  const groupedActivities = useMemo(() => {
    const groups: { [key: string]: Activity[] } = {};
    filteredActivities.forEach(act => {
      const dateKey = act.date;
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(act);
    });
    return groups;
  }, [filteredActivities]);

  const handleAddActivity = (newActivityData: Partial<Activity>) => {
    if (newActivityData.label && newActivityData.date) {
      const activity: Activity = {
        id: `ACT-${Date.now()}`,
        date: newActivityData.date,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: newActivityData.type as ActivityType,
        label: newActivityData.label,
        status: newActivityData.status as ActivityStatus,
        details: newActivityData.details || '',
      };
      setActivities([activity, ...activities]);
      logActivity('ADD_ACTIVITY', 'Added a new task');
      setIsAddModalOpen(false);
    }
  };
  
  const toggleStatus = (id: string) => {
    setActivities(activities.map(a => 
      a.id === id ? { ...a, status: a.status === 'completed' ? 'pending' : 'completed' } : a
    ));
  };
  
  const handleViewDayDetails = (date: string) => {
    const activitiesOnDay = groupedActivities[date] || [];
    if (activitiesOnDay.length > 0) {
      setViewedDate(date);
      setIsDetailsModalOpen(true);
    }
  };

  // --- CALENDAR LOGIC ---
  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay(); // 0 = Sunday

  const calendarDays = useMemo(() => {
    const days = [];
    for (let i = 0; i < firstDayOfMonth; i++) days.push({ key: `pad-${i}`, isPadding: true });
    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      days.push({
        key: dateStr, date: dateStr, dayNumber: day,
        isToday: dateStr === new Date().toISOString().split('T')[0],
      });
    }
    return days;
  }, [month, year, daysInMonth, firstDayOfMonth]);
  
  const changeMonth = (offset: number) => setCurrentDate(new Date(year, month + offset, 1));

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Activity Hub</h1>
          <p className="text-gray-500 text-sm">Plan tasks and visualize regional pest activity.</p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus size={18} /> Add Activity
        </Button>
      </div>

      {/* View Toggler Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex gap-6" aria-label="Tabs">
          <button
            onClick={() => setActiveView('calendar')}
            className={`shrink-0 flex items-center gap-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeView === 'calendar'
                ? 'border-b-2 border-primary text-primary'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Calendar size={16} /> Calendar View
          </button>
           <button
            onClick={() => setActiveView('irrigationCalculator')}
            className={`shrink-0 flex items-center gap-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeView === 'irrigationCalculator'
                ? 'border-b-2 border-primary text-primary'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Zap size={16} /> Irrigation Calculator
          </button>
          <button
            onClick={() => setActiveView('irrigationLog')}
            className={`shrink-0 flex items-center gap-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeView === 'irrigationLog'
                ? 'border-b-2 border-primary text-primary'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Droplets size={16} /> Irrigation Log
          </button>
          <button
            onClick={() => setActiveView('pestMap')}
            className={`shrink-0 flex items-center gap-2 px-1 py-3 text-sm font-semibold transition-colors ${
              activeView === 'pestMap'
                ? 'border-b-2 border-primary text-primary'
                : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Bug size={16} /> Pest Map View
          </button>
        </nav>
      </div>

      {/* Conditional Content */}
      {activeView === 'calendar' && (
        <>
          {/* Filters Toolbar */}
          <Card className="p-3 mb-6 flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <Input 
                className="pl-10 w-full"
                placeholder="Search activities..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="flex gap-3">
              <select 
                className="px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none w-full md:w-auto"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value as any)}
              >
                <option value="all">All Types</option>
                <option value="planting">Planting</option><option value="fertilizer">Fertilizer</option><option value="pesticide">Pesticide</option><option value="irrigation">Irrigation</option><option value="scan">Scan</option><option value="alert">Alert</option><option value="market">Market</option>
              </select>
              <div className="flex bg-gray-100 p-1 rounded-xl">
                {(['all', 'pending', 'completed'] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                      filterStatus === status ? 'bg-white text-primary shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </Card>

          {/* Calendar View */}
          <Card className="flex-1 flex flex-col p-0">
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <h3 className="font-bold text-lg text-primary">
                  {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => changeMonth(-1)}><ChevronLeft size={20} /></Button>
                  <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
                  <Button variant="ghost" size="sm" className="p-2 h-auto" onClick={() => changeMonth(1)}><ChevronRight size={20} /></Button>
              </div>
            </div>
            <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400 border-b border-gray-100">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => <div key={day} className="py-3">{day}</div>)}
            </div>
            <div className="flex-1 grid grid-cols-7 grid-rows-6">
              {calendarDays.map(day => {
                if (day.isPadding) return <div key={day.key} className="border-r border-b border-gray-100"></div>;
                
                const dayActivities = groupedActivities[day.date as string] || [];
                const hasAlert = dayActivities.some(act => act.type === 'alert');

                return (
                  <div 
                    key={day.key} 
                    className={`relative p-2 border-r border-b border-gray-100 transition-colors min-h-[110px] flex flex-col 
                      ${dayActivities.length > 0 ? 'cursor-pointer' : ''}
                      ${isDetailsModalOpen && viewedDate === day.date 
                        ? 'bg-primary/10' 
                        : hasAlert 
                        ? 'bg-alert/10 hover:bg-alert/20' 
                        : dayActivities.length > 0 ? 'hover:bg-gray-50' : 'bg-gray-50/30'}
                      ${hasAlert ? 'border-l-4 border-alert' : ''}
                    `}
                    onClick={() => handleViewDayDetails(day.date as string)}
                  >
                    <span className={`self-end text-xs font-bold ${
                      day.isToday ? 'text-white bg-primary rounded-full w-5 h-5 flex items-center justify-center' 
                      : viewedDate === day.date ? 'text-primary' : 'text-gray-600'
                    }`}>{day.dayNumber}</span>
                    
                    <div className="mt-1 flex-1 space-y-1 overflow-hidden">
                      {dayActivities.slice(0, 2).map(act => (
                        <div 
                          key={act.id} 
                          className="flex items-center gap-1.5 p-1 rounded-md bg-white shadow-xs border border-gray-100" 
                          title={act.label}
                        >
                          <div className={`w-2 h-2 rounded-full shrink-0 ${getActivityColor(act.type)}`}></div>
                          <span className="truncate text-xs font-medium text-gray-800 leading-tight">{act.label}</span>
                        </div>
                      ))}
                      {dayActivities.length > 2 && (
                        <div className="text-primary font-bold text-xs pl-1 pt-1 mt-1">
                          + {dayActivities.length - 2} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </>
      )}

      {activeView === 'irrigationCalculator' && <IrrigationCalculator />}
      {activeView === 'irrigationLog' && <IrrigationLog />}
      {activeView === 'pestMap' && <PestMapView />}

      <AddActivityModal 
        isOpen={isAddModalOpen} 
        onClose={() => setIsAddModalOpen(false)} 
        onSave={handleAddActivity}
        defaultDate={new Date().toISOString().split('T')[0]}
      />
      <ActivityDetailModal
        isOpen={isDetailsModalOpen}
        onClose={() => setIsDetailsModalOpen(false)}
        date={viewedDate}
        activities={viewedDate ? groupedActivities[viewedDate] || [] : []}
        onToggleStatus={toggleStatus}
      />
    </div>
  );
};

// --- Modals ---
interface AddActivityModalProps {
  isOpen: boolean; onClose: () => void;
  onSave: (activity: Partial<Activity>) => void;
  defaultDate: string;
}

const AddActivityModal: React.FC<AddActivityModalProps> = ({ isOpen, onClose, onSave, defaultDate }) => {
  const [newActivity, setNewActivity] = useState<Partial<Activity>>({ type: 'general', status: 'pending', date: defaultDate });
  React.useEffect(() => { setNewActivity(prev => ({ ...prev, date: defaultDate })); }, [defaultDate, isOpen]);
  const handleSaveClick = () => { onSave(newActivity); setNewActivity({ type: 'general', status: 'pending', date: defaultDate }); };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Activity">
       <div className="space-y-4">
          <Input label="Task Name" placeholder="e.g. Apply Fertilizer" value={newActivity.label || ''} onChange={(e) => setNewActivity({...newActivity, label: e.target.value})} />
          <div className="grid grid-cols-2 gap-4">
            <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Date</label>
                <Input type="date" value={newActivity.date} onChange={(e) => setNewActivity({...newActivity, date: e.target.value})} />
            </div>
            <div>
                <label className="text-sm font-medium text-gray-700 block mb-1.5">Category</label>
                <select className="w-full px-4 py-2.5 rounded-xl border border-gray-300 bg-white focus:outline-none" value={newActivity.type} onChange={(e) => setNewActivity({...newActivity, type: e.target.value as any})}>
                  <option value="general">General</option><option value="planting">Planting</option><option value="fertilizer">Fertilizer</option><option value="pesticide">Pesticide</option><option value="irrigation">Irrigation</option><option value="market">Market</option>
                </select>
            </div>
          </div>
          <Input label="Details (Optional)" placeholder="e.g. 50kg for North Field" value={newActivity.details || ''} onChange={(e) => setNewActivity({...newActivity, details: e.target.value})} />
          <div className="pt-4 flex gap-3"><Button variant="ghost" className="flex-1" onClick={onClose}>Cancel</Button><Button className="flex-1" onClick={handleSaveClick} disabled={!newActivity.label}>Save Activity</Button></div>
       </div>
    </Modal>
  );
};

interface ActivityDetailModalProps {
  isOpen: boolean; onClose: () => void; date: string | null; activities: Activity[];
  onToggleStatus: (id: string) => void;
}

const ActivityDetailModal: React.FC<ActivityDetailModalProps> = ({ isOpen, onClose, date, activities, onToggleStatus }) => {
  if (!isOpen || !date) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Activities for ${new Date(date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`}>
      <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 -mr-2">
        {activities.map(activity => (
          <Card key={activity.id} className={`p-3 flex items-start gap-3 transition-opacity ${activity.status === 'completed' ? 'opacity-60' : ''}`}>
              <div className={`mt-1 w-8 h-8 rounded-full flex items-center justify-center shrink-0 text-white ${getActivityColor(activity.type)}`}>{getActivityIcon(activity.type, 16)}</div>
              <div className="flex-1">
                 <h4 className={`font-semibold text-sm ${activity.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-800'}`}>{activity.label}</h4>
                 <p className="text-xs text-gray-500">{activity.details || 'No details'}</p>
              </div>
              <button onClick={() => onToggleStatus(activity.id)} className={`p-1 rounded-full ${activity.status === 'completed' ? 'text-green-500 bg-green-100' : 'text-gray-300 hover:text-primary'}`}><CheckCircle size={18} /></button>
          </Card>
        ))}
      </div>
    </Modal>
  );
};
