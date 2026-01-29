export interface Land {
  id: string;
  farmerId: string;
  name: string;
  crop: string;
  sizeAcres: number;
  soilType: string;
  irrigation: string;
  healthScore: number;
  lastScanDate: string;
  location: string;
  pestAlertLevel: 'low' | 'medium' | 'high' | 'none';
  imageUrl?: string;
  // New detailed fields
  status: 'active' | 'inactive' | 'fallow';
  gps: { lat: number; lon: number };
  soilPH: number;
  soilMoisture: number; // as a percentage
  terrain: 'flat' | 'sloped' | 'mixed';
  notes: string;
  // Fields for freshness
  harvestDate: string; // YYYY-MM-DD
  freshnessWindowDays: number;
}

export interface PestAlert {
  id: string;
  pestName: string;
  reportedCount: number;
  radiusKm: number;
  severity: 'low' | 'medium' | 'high';
  affectedCrop: string;
}

export interface FarmerProfile {
  id: string;
  name: string;
  location: string;
  language: 'en' | 'ml' | 'hi' | 'bn' | 'ta' | 'te';
  experienceYears: number;
  trustScore: number;
  phone?: string;
  email?: string;
  certifications: string[];
}

export interface ConsumerProfile {
  id: string;
  name: string;
  location: string;
  preferences: string[];
  lastPurchaseDate: string;
}

export interface CartItem {
  landId: string;
  quantity: number;
}

export interface ConsumerOrderItem {
  landId: string;
  name: string; 
  qty: number;
  // FIX: Changed 'unit' type to a more specific union to match usage.
  unit: 'pc' | 'kg';
  pricePerUnit: number;
  farmerName: string;
  imageUrl?: string;
}

export interface ConsumerOrder {
  id: string;
  date: string;
  status: 'Processing' | 'In Transit' | 'Delivered' | 'Cancelled';
  items: ConsumerOrderItem[];
  total: number;
}

export interface MarketListing {
  id: string;
  landId: string;
  cropType: string;
  quantityKg: number;
  pricePerQuintal: number;
  healthScore: number;
  freshnessScore: number;
  harvestDate: string;
  qualityBadge: 'premium' | 'standard' | 'below_grade';
  farmerName?: string;
}

export interface Scheme {
  id: string;
  name: string;
  category: 'Income Support' | 'Insurance' | 'Subsidy' | 'Credit / Loan' | 'Crop-Specific';
  level: 'Central' | 'State';
  state?: string;
  shortDescription: string;
  keyBenefit: string;
  eligibilitySummary: string;
  fullDescription: string;
  benefitsList: string[];
  documentsList: string[];
  applicationProcess: string[];
  officialLink: string;
  isPotentiallyEligible: boolean;
  cropTags?: string[];
  source: string;
  lastUpdated: string;
}

export type ActivityType = 'planting' | 'fertilizer' | 'pesticide' | 'irrigation' | 'scan' | 'alert' | 'market' | 'scheme' | 'sales' | 'general';
export type ActivityStatus = 'completed' | 'pending' | 'missed';

export interface Activity {
  id:string;
  date: string; // YYYY-MM-DD
  time?: string;
  type: ActivityType;
  label: string;
  status: ActivityStatus;
  details?: string;
  landId?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: number;
}

export interface MarketCommodity {
  id: string;
  commodity: string;
  market: string;
  currentPrice: number; // in ₹/Quintal
  previousPrice: number;
  priceChange: number; // percentage
  trend: 'rising' | 'falling' | 'stable';
  volume: number; // in Tonnes
  lastUpdated: string;
  source: string;
  isLive?: boolean;
}

export interface LanguageDictionary {
  [key: string]: {
    en: string;
    ml: string;
    hi: string;
    bn: string;
    ta: string;
    te: string;
  };
}

export interface MarketPriceData {
  marketName: string;
  location: string;
  minPrice: number;
  maxPrice: number;
  modalPrice: number;
  lastUpdated: string;
}

export interface CommodityMarketData {
  [commodity: string]: MarketPriceData[];
}

export interface MSPData {
  price: number;
  year: string;
  procurementAgency: string;
}

export interface CommodityMSPData {
  [commodity: string]: MSPData[];
}

export interface SaleRecord {
  id: string;
  date: string; // YYYY-MM-DD
  commodity: string;
  quantityKg: number;
  pricePerQuintal: number;
  market: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerLocation: string;
  crop: string;
  quantityKg: number;
  status: 'pending' | 'approved' | 'rejected';
  timestamp: string; // ISO string
  notes?: string;
}

export interface MarketplaceNotification {
  id: string;
  type: 'order' | 'system' | 'subscription';
  message: string;
  timestamp: string; // ISO string
}

export interface ConsumerNotification {
  id: string;
  type: 'order' | 'delivery' | 'subscription' | 'promo' | 'system';
  title: string;
  message: string;
  timestamp: string; // ISO string
  isRead: boolean;
  link?: string; // Optional link for navigation
}

export interface PestLocationData {
  latitude: number;
  longitude: number;
  pestType: string;
  weight: number; // severity or frequency
  date: string; // YYYY-MM-DD
}

// --- Subscription Management Types ---

export type SubscriptionStatus = 'active' | 'paused' | 'pending approval' | 'cancelled';
export type SubscriptionFrequency = 'weekly' | 'bi-weekly' | 'monthly';

export interface SubscriptionItem {
  crop: string;
  quantityKg: number;
}

export interface Subscription {
  id: string;
  consumerId: string;
  consumerName: string;
  consumerLocation: string;
  items: SubscriptionItem[];
  frequency: SubscriptionFrequency;
  startDate: string; // YYYY-MM-DD
  nextDelivery: string; // YYYY-MM-DD
  status: SubscriptionStatus;
  type: 'Fixed Monthly Basket' | 'Custom Crop Subscription';
  notes?: string;
}

export type OnboardingData = {
  userType: 'farmer' | 'consumer' | null;
  name: string;
  phone: string;
  email: string;
  password?: string;
  location: {
    state: string;
    district: string;
    village?: string;
    gps?: { lat: number; lon: number };
  };
  land: {
    area: number | '';
    unit: 'acres' | 'hectares';
  };
  soilType: string;
  crop: {
    status: 'new' | 'existing' | null;
    type: string;
    sowingMonth: string;
    ageDays: number | '';
    photos: File[];
  };
};


// --- Honor Score System Types ---
export type HonorScoreTier = 'Excellent' | 'Good' | 'Fair' | 'At Risk';

export interface HonorScoreHistoryEntry {
  date: string; // ISO string
  change: number;
  reason: string;
  scoreAfter: number;
}

export interface HonorScoreData {
  score: number;
  lastActivityDate: string; // YYYY-MM-DD
  lastLoginDate: string; // YYYY-MM-DD
  pointsGainedToday: number;
  history: HonorScoreHistoryEntry[];
}