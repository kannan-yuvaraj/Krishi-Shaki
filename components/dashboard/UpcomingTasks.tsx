import React from 'react';
import { Card, Button } from '../ui/Common';
import { Activity } from '../../types';
import { CheckCircle, Sprout, Droplets, Bug, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface UpcomingTasksProps {
  activities: Activity[];
}

const getActivityIcon = (type: Activity['type']) => {
  // FIX: Replaced JSX.Element with React.ReactElement to resolve "Cannot find namespace 'JSX'" error.
  const icons: { [key in Activity['type']]?: React.ReactElement } = {
    fertilizer: <Sprout size={16} className="text-yellow-600" />,
    pesticide: <Bug size={16} className="text-red-600" />,
    irrigation: <Droplets size={16} className="text-blue-600" />,
    alert: <AlertTriangle size={16} className="text-orange-600" />,
  };
  return icons[type] || <Clock size={16} className="text-gray-600" />;
};

export const UpcomingTasks: React.FC<UpcomingTasksProps> = ({ activities }) => {
  const navigate = useNavigate();
  const today = new Date().toISOString().split('T')[0];
  
  const upcomingTasks = activities
    .filter(act => act.status === 'pending' && act.date >= today)
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 4); // Limit to 4 tasks

  return (
    <Card>
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-bold text-gray-800">Upcoming Tasks</h3>
        <Button variant="ghost" size="sm" className="group" onClick={() => navigate('/app/activity')}>
          View All <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
        </Button>
      </div>
      {upcomingTasks.length > 0 ? (
        <div className="space-y-3">
          {upcomingTasks.map(task => (
            <div key={task.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100 hover:bg-gray-100 transition-colors">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-full shadow-sm">
                  {getActivityIcon(task.type)}
                </div>
                <div>
                  <p className="font-semibold text-sm text-gray-800">{task.label}</p>
                  <p className="text-xs text-gray-500">{new Date(task.date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long' })}{task.time ? `, ${task.time}`:''}</p>
                </div>
              </div>
              <button className="p-1 text-gray-300 hover:text-primary rounded-full transition-colors" title="Mark as complete">
                <CheckCircle size={20} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-gray-500">
          <CheckCircle size={32} className="mx-auto text-green-500 mb-2" />
          <p className="font-medium">No pending tasks!</p>
          <p className="text-sm">You're all caught up.</p>
        </div>
      )}
    </Card>
  );
};