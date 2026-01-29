import React from 'react';
import { Card } from '../ui/Common';
import { Sparkles, TrendingUp, AlertTriangle, CloudRain } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const insights = [
    { text: "Rice prices are trending up this week in Palakkad market.", icon: <TrendingUp size={16} />, color: 'text-green-500' },
    { text: "Slight pest activity detected 12km away. Stay alert.", icon: <AlertTriangle size={16} />, color: 'text-yellow-500' },
    { text: "Light rain expected tomorrow. Good for fertilizer application.", icon: <CloudRain size={16} />, color: 'text-blue-500' },
];

export const AIInsightsDashboardCard: React.FC = () => {
    const navigate = useNavigate();

    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                    <Sparkles size={20} className="text-ai" />
                    AI Insights
                </h3>
                <button onClick={() => navigate('/app/chat')} className="text-xs font-bold text-primary hover:underline">
                    Ask AI
                </button>
            </div>
            <div className="space-y-3">
                {insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                        <div className={`mt-1 shrink-0 ${insight.color}`}>{insight.icon}</div>
                        <p className="text-sm text-gray-700">{insight.text}</p>
                    </div>
                ))}
            </div>
        </Card>
    );
};
