import React, { useState, useMemo } from 'react';
import { MarketPriceData, MSPData, SaleRecord, MarketCommodity } from '../../types';
import { MOCK_COMMODITY_MARKET_DATA, MOCK_MSP_DATA, MOCK_SALES_HISTORY, MOCK_MARKET_DATA } from '../../constants';
import { Card, Button } from '../ui/Common';
import { 
  Globe, BarChart, MapPin, ChevronsDown, ChevronsUp, Repeat, Clock, TrendingUp, Landmark, User, Minus, TrendingDown, ArrowRight
} from 'lucide-react';
import { ResponsiveContainer, Line, XAxis, YAxis, Tooltip, Legend as RechartsLegend, Bar, LineChart } from 'recharts';
import { useLocalization } from '../../contexts/LocalizationContext';
import { useHonorScore } from '../../contexts/HonorScoreContext';

// --- SUB-COMPONENT: AllCommoditiesView ---
interface AllCommoditiesViewProps {
  onSelectCommodity: (commodity: string) => void;
}
const AllCommoditiesView: React.FC<AllCommoditiesViewProps> = ({ onSelectCommodity }) => {
  const getTrendIcon = (trend: 'rising' | 'falling' | 'stable') => {
    switch (trend) {
      case 'rising': return <TrendingUp size={18} className="text-green-500" />;
      case 'falling': return <TrendingDown size={18} className="text-red-500" />;
      case 'stable': return <Minus size={18} className="text-gray-500" />;
    }
  };

  return (
    <Card className="p-0 overflow-hidden">
      <div className="p-4 border-b">
        <h3 className="font-bold text-lg text-gray-800">Live Commodity Overview</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-500">
          <thead className="text-xs text-gray-700 uppercase bg-gray-50">
            <tr>
              <th scope="col" className="px-6 py-3">Commodity</th>
              <th scope="col" className="px-6 py-3">Top Market</th>
              <th scope="col" className="px-6 py-3">Price (₹/Qtl)</th>
              <th scope="col" className="px-6 py-3">Trend</th>
              <th scope="col" className="px-6 py-3">Volume (Tonnes)</th>
              <th scope="col" className="px-6 py-3"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {MOCK_MARKET_DATA.map(item => (
              <tr key={item.id} className="bg-white border-b hover:bg-gray-50">
                <td className="px-6 py-4 font-bold text-gray-900 whitespace-nowrap">{item.commodity}</td>
                <td className="px-6 py-4">{item.market}</td>
                <td className="px-6 py-4 font-semibold text-gray-800">₹{item.currentPrice.toLocaleString()}</td>
                <td className="px-6 py-4">
                  <span className="flex items-center gap-1 font-medium" style={{ color: item.priceChange > 0 ? '#10B981' : item.priceChange < 0 ? '#EF4444' : '#6B7280' }}>
                    {getTrendIcon(item.trend)}
                    {item.priceChange !== 0 ? `${item.priceChange.toFixed(1)}%` : ''}
                  </span>
                </td>
                <td className="px-6 py-4">{item.volume}</td>
                <td className="px-6 py-4 text-right">
                  <Button variant="ghost" size="sm" className="group" onClick={() => onSelectCommodity(item.commodity.replace(' (Dhan)', '').replace(' (Nendran)', ''))}>
                    Details <ArrowRight size={14} className="ml-1 group-hover:translate-x-1 transition-transform"/>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};


// --- SUB-COMPONENT: MarketCard ---
interface MarketCardProps {
  marketData: MarketPriceData;
}
const MarketCard: React.FC<MarketCardProps> = ({ marketData }) => {
  const { t } = useLocalization();
  const timeSinceUpdate = () => {
    const diff = new Date().getTime() - new Date(marketData.lastUpdated).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 5) return "just now";
    return `${minutes}m ago`;
  };

  return (
    <Card className="flex flex-col h-full border-t-4 border-t-primary animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-bold text-gray-800">{marketData.marketName}</h3>
          <p className="flex items-center gap-1 text-sm text-gray-500 mt-1">
            <MapPin size={14} /> {marketData.location}
          </p>
        </div>
        <div className="flex items-center gap-1 text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
           <Clock size={12} /> {timeSinceUpdate()}
        </div>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center gap-4 bg-soft p-4 rounded-xl border border-green-100">
          <div className="p-2 bg-white rounded-full shadow-sm"><Repeat className="text-primary" size={24} /></div>
          <div>
            <p className="text-sm text-gray-500">{t('modalPrice')}</p>
            <h4 className="text-2xl font-bold text-primary">
              ₹{marketData.modalPrice.toLocaleString()}
              <span className="text-base font-normal text-gray-500">/Qtl</span>
            </h4>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-3 pt-2">
          <div className="flex items-start gap-3">
            <ChevronsDown className="text-red-500 mt-1 shrink-0" size={20} />
            <div>
              <p className="text-xs text-gray-500">{t('minPrice')}</p>
              <h5 className="font-bold text-gray-800">₹{marketData.minPrice.toLocaleString()}</h5>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <ChevronsUp className="text-green-500 mt-1 shrink-0" size={20} />
            <div>
              <p className="text-xs text-gray-500">{t('maxPrice')}</p>
              <h5 className="font-bold text-gray-800">₹{marketData.maxPrice.toLocaleString()}</h5>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};

// --- COMPONENT: Main Page ---
type Tab = 'local' | 'msp' | 'sales';

export const MarketInsightsPage: React.FC = () => {
  const { t } = useLocalization();
  const [selectedCommodity, setSelectedCommodity] = useState('all');
  const [activeTab, setActiveTab] = useState<Tab>('local');
  const { logActivity } = useHonorScore();

  const handleCommodityChange = (commodity: string) => {
    setSelectedCommodity(commodity);
    setActiveTab('local'); // Reset to first tab on change
    if (commodity !== 'all') {
      logActivity('CHECK_MARKET', `Viewed ${commodity} prices`);
    }
  };

  const availableCommodities = useMemo(() => Object.keys(MOCK_COMMODITY_MARKET_DATA).sort(), []);
  
  const marketDataForCommodity = MOCK_COMMODITY_MARKET_DATA[selectedCommodity] || [];
  const mspDataForCommodity = MOCK_MSP_DATA[selectedCommodity] || [];
  const salesDataForCommodity = MOCK_SALES_HISTORY.filter(s => s.commodity === selectedCommodity);

  const renderContent = () => {
    if (selectedCommodity === 'all') {
      return <AllCommoditiesView onSelectCommodity={handleCommodityChange} />;
    }
    
    switch (activeTab) {
      case 'local':
        return (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {marketDataForCommodity.length > 0 ? (
              marketDataForCommodity.map((market) => (
                <MarketCard key={market.marketName} marketData={market} />
              ))
            ) : (
               <div className="col-span-full text-center py-10">
                  <p className="text-gray-500">No local market data available for {selectedCommodity}.</p>
               </div>
            )}
          </div>
        );
      case 'msp':
         return (
          <Card className="p-6">
            <h3 className="font-bold text-lg mb-4">MSP Trends for {selectedCommodity}</h3>
             {mspDataForCommodity.length > 0 ? (
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                     <LineChart data={mspDataForCommodity} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                        <XAxis dataKey="year" />
                        <YAxis domain={['dataMin - 100', 'dataMax + 100']} />
                        <Tooltip />
                        <RechartsLegend />
                        <Line type="monotone" dataKey="price" name="MSP Price (₹)" stroke="#1B5E20" strokeWidth={3} />
                     </LineChart>
                  </ResponsiveContainer>
                </div>
             ) : (
                <p className="text-center py-10 text-gray-500">No MSP data available for {selectedCommodity}.</p>
             )}
          </Card>
        );
      case 'sales':
         return (
           <Card className="p-6">
             <h3 className="font-bold text-lg mb-4">Your Sales History for {selectedCommodity}</h3>
             {salesDataForCommodity.length > 0 ? (
               <div className="overflow-x-auto">
                 <table className="w-full text-sm text-left text-gray-500">
                   <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                     <tr>
                       <th scope="col" className="px-6 py-3">Date</th>
                       <th scope="col" className="px-6 py-3">Quantity (Kg)</th>
                       <th scope="col" className="px-6 py-3">Price/Qtl (₹)</th>
                       <th scope="col" className="px-6 py-3">Market</th>
                     </tr>
                   </thead>
                   <tbody>
                     {salesDataForCommodity.map(sale => (
                       <tr key={sale.id} className="bg-white border-b">
                         <td className="px-6 py-4 font-medium text-gray-900">{sale.date}</td>
                         <td className="px-6 py-4">{sale.quantityKg}</td>
                         <td className="px-6 py-4">{sale.pricePerQuintal}</td>
                         <td className="px-6 py-4">{sale.market}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               </div>
             ) : (
                <p className="text-center py-10 text-gray-500">You have no sales history for {selectedCommodity}.</p>
             )}
           </Card>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <Globe size={24} className="text-primary" />
            {t('insights')}
          </h1>
          <p className="text-gray-500 text-sm mt-1">{t('marketInsightsDescription')}</p>
        </div>
        
        <select 
          className="w-full md:w-72 px-4 py-3 rounded-xl border border-gray-300 bg-white text-base focus:outline-none focus:ring-2 focus:ring-primary/50 shadow-sm"
          value={selectedCommodity}
          onChange={(e) => handleCommodityChange(e.target.value)}
        >
          <option value="all">{t('allCommodities')}</option>
          {availableCommodities.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {selectedCommodity !== 'all' && (
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex gap-6" aria-label="Tabs">
            {[
              { id: 'local', name: t('localMarket'), icon: TrendingUp },
              { id: 'msp', name: t('govtMSP'), icon: Landmark },
              { id: 'sales', name: t('yourSales'), icon: User },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as Tab)}
                className={`shrink-0 flex items-center gap-2 px-1 py-4 text-sm font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-primary text-primary'
                    : 'border-b-2 border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon size={16} /> {tab.name}
              </button>
            ))}
          </nav>
        </div>
      )}
      
      <div>{renderContent()}</div>
    </div>
  );
};