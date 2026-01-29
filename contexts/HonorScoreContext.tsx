import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { HonorScoreData, HonorScoreHistoryEntry, HonorScoreTier } from '../types';

// --- CONFIGURATION ---
const DAILY_DECAY = 0.1;
const DAILY_POINT_CAP = 1.0;
const POINTS_PER_ACTION: { [key: string]: number } = {
  'LOGIN': 0.2,
  'ADD_ACTIVITY': 0.5,
  'LOG_IRRIGATION': 0.6,
  'UPDATE_LAND': 0.4,
  'CHECK_MARKET': 0.3,
};
const HISTORY_LENGTH = 30;

// --- UTILITY FUNCTIONS ---
const getToday = () => new Date().toISOString().split('T')[0];

const getTier = (score: number): { tier: HonorScoreTier, color: string } => {
  if (score >= 90) return { tier: 'Excellent', color: '#4CAF50' }; // fresh
  if (score >= 75) return { tier: 'Good', color: '#8BC34A' }; // lime-ish
  if (score >= 50) return { tier: 'Fair', color: '#FFC107' }; // amber
  return { tier: 'At Risk', color: '#F44336' }; // red
};

// --- CONTEXT DEFINITION ---
interface HonorScoreContextType {
  scoreData: HonorScoreData;
  tierInfo: { tier: HonorScoreTier, color: string };
  logActivity: (type: keyof typeof POINTS_PER_ACTION, reason: string) => void;
}

const HonorScoreContext = createContext<HonorScoreContextType | undefined>(undefined);

// --- PROVIDER COMPONENT ---
export const HonorScoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [scoreData, setScoreData] = useState<HonorScoreData>({
    score: 100,
    lastActivityDate: getToday(),
    lastLoginDate: '',
    pointsGainedToday: 0,
    history: [],
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // 1. Load data from local storage
    const savedDataRaw = localStorage.getItem('krishi_honor_score_data');
    let data: HonorScoreData = savedDataRaw ? JSON.parse(savedDataRaw) : { ...scoreData, lastActivityDate: new Date(Date.now() - 86400000).toISOString().split('T')[0] }; // Start with yesterday if new

    const today = getToday();

    // 2. Calculate decay for inactive days
    const lastDate = new Date(data.lastActivityDate);
    const todayDate = new Date(today);
    const inactiveDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 3600 * 24));
    
    if (inactiveDays > 0) {
      const decayAmount = inactiveDays * DAILY_DECAY;
      const newScore = Math.max(0, data.score - decayAmount);

      if (newScore !== data.score) {
          const historyEntry: HonorScoreHistoryEntry = {
            date: new Date().toISOString(),
            change: -decayAmount,
            reason: `${inactiveDays} day${inactiveDays > 1 ? 's' : ''} of inactivity`,
            scoreAfter: newScore,
          };
          data.history = [historyEntry, ...data.history].slice(0, HISTORY_LENGTH);
          data.score = newScore;
      }
      data.pointsGainedToday = 0; // Reset points for the new active day
    }

    // 3. Handle daily login point
    if (data.lastLoginDate !== today) {
        data.lastLoginDate = today;
        const pointValue = POINTS_PER_ACTION['LOGIN'];
        const currentPoints = data.lastActivityDate === today ? data.pointsGainedToday : 0;
        
        if (currentPoints < DAILY_POINT_CAP) {
            const pointsToAdd = Math.min(pointValue, DAILY_POINT_CAP - currentPoints);
            if(pointsToAdd > 0) {
                const newScore = Math.min(100, data.score + pointsToAdd);
                const historyEntry: HonorScoreHistoryEntry = {
                    date: new Date().toISOString(),
                    change: pointsToAdd,
                    reason: 'Daily Login',
                    scoreAfter: newScore,
                };
                data.history = [historyEntry, ...data.history].slice(0, HISTORY_LENGTH);
                data.score = newScore;
                data.pointsGainedToday = currentPoints + pointsToAdd;
            }
        }
    }
    
    // 4. Update state and storage
    data.lastActivityDate = today; // Logging in is an activity
    setScoreData(data);
    localStorage.setItem('krishi_honor_score_data', JSON.stringify(data));
    setIsInitialized(true);
  }, []);

  const logActivity = useCallback((type: keyof typeof POINTS_PER_ACTION, reason: string) => {
    if (!isInitialized) return; // Prevent logging before initialization

    setScoreData(prevData => {
        const today = getToday();
        const pointValue = POINTS_PER_ACTION[type];
        
        // Reset points if it's a new day
        const currentPointsGained = prevData.lastActivityDate === today ? prevData.pointsGainedToday : 0;
        
        if (currentPointsGained >= DAILY_POINT_CAP) {
            // Already hit the cap for today, do nothing
            return prevData;
        }

        const pointsToAdd = Math.min(pointValue, DAILY_POINT_CAP - currentPointsGained);
        if (pointsToAdd <= 0) return prevData;

        const newScore = Math.min(100, prevData.score + pointsToAdd);

        const historyEntry: HonorScoreHistoryEntry = {
            date: new Date().toISOString(),
            change: pointsToAdd,
            reason: reason,
            scoreAfter: newScore,
        };

        const newData: HonorScoreData = {
            ...prevData,
            score: newScore,
            lastActivityDate: today,
            pointsGainedToday: currentPointsGained + pointsToAdd,
            history: [historyEntry, ...prevData.history].slice(0, HISTORY_LENGTH),
        };

        localStorage.setItem('krishi_honor_score_data', JSON.stringify(newData));
        return newData;
    });
  }, [isInitialized]);

  const tierInfo = getTier(scoreData.score);

  return (
    <HonorScoreContext.Provider value={{ scoreData, tierInfo, logActivity }}>
      {children}
    </HonorScoreContext.Provider>
  );
};

// --- HOOK ---
export const useHonorScore = (): HonorScoreContextType => {
  const context = useContext(HonorScoreContext);
  if (!context) {
    throw new Error('useHonorScore must be used within a HonorScoreProvider');
  }
  return context;
};