import React from 'react';
import { Modal, Badge } from '../ui/Common';
import { useHonorScore } from '../../contexts/HonorScoreContext';
import { TrendingUp, TrendingDown, ChevronsUp, ChevronUp, ChevronsDown, Minus } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const tierDetails = {
    'Excellent': {
        icon: <ChevronsUp />,
        color: 'text-green-600 bg-green-50 border-green-200',
        description: "You have full access to all subsidies and platform benefits. Keep up the great work!"
    },
    'Good': {
        icon: <ChevronUp />,
        color: 'text-yellow-800 bg-yellow-50 border-yellow-200',
        description: "You have partial subsidy eligibility. A little more consistent activity will unlock full benefits."
    },
    'Fair': {
        icon: <Minus />,
        color: 'text-orange-800 bg-orange-50 border-orange-200',
        description: "Your benefits are reduced. Log your farm activities daily to improve your score and regain access."
    },
    'At Risk': {
        icon: <ChevronsDown />,
        color: 'text-red-800 bg-red-50 border-red-200',
        description: "Your subsidies are currently paused. Consistent engagement is required to restore your benefits."
    }
};

export const HonorScoreDetailsModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { scoreData, tierInfo } = useHonorScore();

  const chartData = scoreData.history
    .slice(0, 30) // Take last 30 entries
    .reverse() // Chronological order
    .map(entry => ({
      date: new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      score: Math.round(entry.scoreAfter)
    }));
    
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="My Honor Score">
      <div className="space-y-6">
        {/* Tier Status Card */}
        <div className={`p-4 rounded-xl border flex items-start gap-4 ${tierDetails[tierInfo.tier].color}`}>
          <div className="text-2xl mt-1">{tierDetails[tierInfo.tier].icon}</div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold">Status: {tierInfo.tier}</h3>
              <Badge variant="neutral">{Math.round(scoreData.score)} / 100</Badge>
            </div>
            <p className="text-sm mt-1">{tierDetails[tierInfo.tier].description}</p>
          </div>
        </div>

        {/* 30-Day Trend Chart */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-2">30-Day Trend</h4>
          <div className="h-48 w-full bg-gray-50 p-2 rounded-lg border">
            {chartData.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                  <XAxis dataKey="date" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis domain={[0, 100]} fontSize={10} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '8px' }} />
                  <Line type="monotone" dataKey="score" stroke={tierInfo.color} strokeWidth={2.5} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
                <div className="flex items-center justify-center h-full text-gray-500">Not enough data for chart.</div>
            )}
          </div>
        </div>

        {/* Recent Activity Log */}
        <div>
          <h4 className="font-semibold text-gray-800 mb-2">Recent History</h4>
          <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
            {scoreData.history.length > 0 ? (
                scoreData.history.map((entry, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-white rounded-lg border text-sm">
                  <div>
                    <p className="font-medium text-gray-700">{entry.reason}</p>
                    <p className="text-xs text-gray-400">{new Date(entry.date).toLocaleString()}</p>
                  </div>
                  <div className={`font-bold flex items-center gap-1 ${entry.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {entry.change > 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                    {entry.change > 0 ? '+' : ''}{entry.change.toFixed(2)}
                  </div>
                </div>
              ))
            ) : (
                <div className="text-center text-gray-500 py-4">No recent activity.</div>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
};