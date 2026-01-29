import React, { useState, useEffect, useCallback } from 'react';
import { Card } from '../ui/Common';
import { Thermometer, Droplets, Wind, CloudRain, AlertTriangle, Sun, Cloud, RefreshCw } from 'lucide-react';
import { FarmerProfile } from '../../types';

interface WeatherCardProps {
  farmer: FarmerProfile;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({ farmer }) => {
  const [weather, setWeather] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const getWeatherIcon = (condition: string) => {
    const lowerCaseCondition = condition.toLowerCase();
    if (lowerCaseCondition.includes('rain')) return <CloudRain size={48} className="text-blue-500" />;
    if (lowerCaseCondition.includes('cloud')) return <Cloud size={48} className="text-gray-500" />;
    if (lowerCaseCondition.includes('sun') || lowerCaseCondition.includes('clear')) return <Sun size={48} className="text-yellow-500" />;
    return <Thermometer size={48} className="text-gray-500" />;
  };

  const fetchWeather = useCallback(() => {
    setLoading(true);
    // --- WEATHER API INTEGRATION POINT ---
    // In a real application, you would fetch from a weather API like OpenWeatherMap.
    // Replace the setTimeout with a fetch call similar to the one commented out below.
    //
    // const API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
    // const locationQuery = farmer.location.split(',')[0]; // e.g., "Palakkad"
    // fetch(`https://api.openweathermap.org/data/2.5/weather?q=${locationQuery}&appid=${API_KEY}&units=metric`)
    //   .then(res => res.json())
    //   .then(data => {
    //      // Map the API response to your state structure
    //      setWeather({
    //        temp: Math.round(data.main.temp),
    //        condition: data.weather[0].main,
    //        humidity: data.main.humidity,
    //        wind: data.wind.speed,
    //        rainProb: data.rain ? data.rain['1h'] || 0 : 0, // Simplified rain probability
    //        alert: data.main.temp > 35 ? 'Extreme Heat Warning' : null,
    //      });
    //      setLastUpdated(new Date());
    //      setLoading(false);
    //   })
    //   .catch(err => {
    //      console.error("Failed to fetch weather", err);
    //      setLoading(false);
    //   });
    
    // Using mock data for demonstration
    setTimeout(() => {
      const isExtreme = Math.random() > 0.85;
      const mockData = {
        temp: 31,
        condition: 'Partly Cloudy',
        humidity: 72,
        wind: 15, // km/h
        rainProb: 25, // percentage
        alert: isExtreme ? 'High Heat Warning: Use extra irrigation.' : null,
      };
      setWeather(mockData);
      setLastUpdated(new Date());
      setLoading(false);
    }, 800);
  }, [farmer.location]);

  // Initial fetch and auto-refresh logic
  useEffect(() => {
    fetchWeather();
    const interval = setInterval(fetchWeather, 5 * 60 * 1000); // Auto-refresh every 5 minutes
    
    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [fetchWeather]);

  return (
    <Card className="flex flex-col">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold text-gray-800">Weather Report</h3>
          <p className="text-sm text-gray-500">{farmer.location}</p>
        </div>
        <button onClick={fetchWeather} className="p-2 hover:bg-gray-100 rounded-full text-gray-400" title="Refresh weather" disabled={loading}>
          <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>
      
      {loading && !weather ? (
        <div className="flex-1 flex items-center justify-center py-10">
          <p className="text-gray-500">Loading weather...</p>
        </div>
      ) : weather ? (
        <div className="flex-1 flex flex-col justify-between mt-4">
          <div className="flex items-center justify-between">
            <div className="flex items-start">
              <span className="text-6xl font-bold text-primary">{weather.temp}</span>
              <span className="text-2xl font-bold text-primary mt-1">°C</span>
            </div>
            {getWeatherIcon(weather.condition)}
          </div>
          <p className="font-semibold text-gray-700 text-lg -mt-2">{weather.condition}</p>
          
          <div className="grid grid-cols-3 gap-4 text-center mt-6">
            <div>
              <Droplets size={20} className="mx-auto text-blue-400 mb-1" />
              <p className="font-bold text-sm text-gray-800">{weather.humidity}%</p>
              <p className="text-xs text-gray-500">Humidity</p>
            </div>
            <div>
              <CloudRain size={20} className="mx-auto text-sky-500 mb-1" />
              <p className="font-bold text-sm text-gray-800">{weather.rainProb}%</p>
              <p className="text-xs text-gray-500">Rain</p>
            </div>
            <div>
              <Wind size={20} className="mx-auto text-gray-400 mb-1" />
              <p className="font-bold text-sm text-gray-800">{weather.wind} km/h</p>
              <p className="text-xs text-gray-500">Wind</p>
            </div>
          </div>
          
          {weather.alert && (
            <div className="mt-4 p-2 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-lg flex items-center gap-2">
              <AlertTriangle size={14} /> {weather.alert}
            </div>
          )}

          <div className="text-xs text-gray-400 text-right mt-4 border-t pt-2">
             Last updated: {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center py-10">
           <p className="text-red-500 text-sm">Could not load weather data.</p>
        </div>
      )}
    </Card>
  );
};