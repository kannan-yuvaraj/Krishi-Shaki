import React from 'react';
import { Card, Button } from '../ui/Common';
import { MarketCommodity } from '../../types';
import { TrendingUp, TrendingDown, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface MarketSnapshotCardProps {
    marketData: MarketCommodity[];
}

export const MarketSnapshotCard: React.FC<MarketSnapshotCardProps> = ({ marketData }) => {
    const navigate = useNavigate();
    
    const sortedByChange = [...marketData].sort((a, b) => b.priceChange - a.priceChange);
    const topGainer = sortedByChange[0];
    const topLoser = sortedByChange[sortedByChange.length - 1];
    
    return (
        <Card>
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-800">Market Snapshot</h3>
                <Button variant="ghost" size="sm" className="group" onClick={() => navigate('/app/market-insights')}>
                    Details <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </Button>
            </div>
            <div className="space-y-3">
                {topGainer && topGainer.priceChange > 0 && (
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div>
                            <p className="font-semibold text-sm text-gray-800">{topGainer.commodity}</p>
                            <p className="text-xs text-gray-500">{topGainer.market}</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-sm text-green-600 flex items-center gap-1">
                                <TrendingUp size={14} /> +{topGainer.priceChange.toFixed(1)}%
                            </p>
                            <p className="text-xs text-gray-500">₹{topGainer.currentPrice.toLocaleString()}</p>
                        </div>
                    </div>
                )}
                {topLoser && topLoser.priceChange < 0 && (
                    <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                        <div>
                            <p className="font-semibold text-sm text-gray-800">{topLoser.commodity}</p>
                            <p className="text-xs text-gray-500">{topLoser.market}</p>
                        </div>
                        <div className="text-right">
                            <p className="font-bold text-sm text-red-600 flex items-center gap-1">
                                <TrendingDown size={14} /> {topLoser.priceChange.toFixed(1)}%
                            </p>
                            <p className="text-xs text-gray-500">₹{topLoser.currentPrice.toLocaleString()}</p>
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};
