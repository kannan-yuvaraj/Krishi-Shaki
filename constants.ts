import { Land, PestAlert, FarmerProfile, Scheme, Activity, LanguageDictionary, MarketCommodity, CommodityMarketData, CommodityMSPData, SaleRecord, Order, MarketplaceNotification, PestLocationData, Subscription, ConsumerProfile, ConsumerNotification } from './types';

export const getPriceData = (crop: string): { price: number, unit: 'pc' | 'kg' } => {
    if (crop.includes('Rice')) return { price: 22.5, unit: 'kg' };
    if (crop.includes('Coconut')) return { price: 35, unit: 'pc' };
    if (crop.includes('Tomato')) return { price: 45, unit: 'kg' };
    if (crop.includes('Banana')) return { price: 40, unit: 'kg' };
    return { price: 50, unit: 'kg' }; // default
};

export const MOCK_FARMERS: FarmerProfile[] = [
  {
    id: 'F-1024',
    name: 'Rajesh Kumar',
    location: 'Palakkad, Kerala',
    language: 'en',
    experienceYears: 15,
    trustScore: 92,
    phone: '9876543210',
    email: 'rajesh.k@krishi.demo',
    certifications: ['Organic', 'Fair Trade'],
  },
  {
    id: 'F-1025',
    name: 'Sita Devi',
    location: 'Thrissur, Kerala',
    language: 'ml',
    experienceYears: 20,
    trustScore: 88,
    phone: '9876543211',
    email: 'sita.d@krishi.demo',
    certifications: ['Organic'],
  },
  {
    id: 'F-1026',
    name: 'Arjun Nair',
    location: 'Wayanad, Kerala',
    language: 'en',
    experienceYears: 8,
    trustScore: 95,
    phone: '9876543212',
    email: 'arjun.n@krishi.demo',
    certifications: ['Rainforest Alliance'],
  },
];
export const MOCK_FARMER = MOCK_FARMERS[0];


export const MOCK_CONSUMER: ConsumerProfile = {
  id: 'C-2048',
  name: 'Ananya',
  location: 'Kochi, Kerala',
  preferences: ['Organic', 'Fresh Vegetables', 'Local'],
  lastPurchaseDate: '2023-10-20',
};

const daysAgo = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
};

export const MOCK_LANDS: Land[] = [
  {
    id: 'L-1-PADDY-24',
    farmerId: 'F-1024',
    name: 'North Field',
    crop: 'Paddy (Rice)',
    sizeAcres: 2.5,
    soilType: 'Alluvial',
    irrigation: 'Canal',
    healthScore: 85,
    lastScanDate: '2023-10-15',
    location: 'Block A',
    pestAlertLevel: 'none',
    status: 'active',
    gps: { lat: 10.7867, lon: 76.6548 },
    soilPH: 6.8,
    soilMoisture: 75,
    terrain: 'flat',
    notes: 'High yield potential. Monitor for stem borer during monsoon.',
    harvestDate: daysAgo(5),
    freshnessWindowDays: 30,
    imageUrl: `https://placehold.co/600x400/a1de93/1b5e20?text=Paddy`,
  },
  {
    id: 'L-2-COCO-24',
    farmerId: 'F-1025',
    name: 'East Grove',
    crop: 'Coconut',
    sizeAcres: 1.2,
    soilType: 'Laterite',
    irrigation: 'Drip',
    healthScore: 65,
    lastScanDate: '2023-10-10',
    location: 'Block B',
    pestAlertLevel: 'medium',
    status: 'active',
    gps: { lat: 10.7900, lon: 76.6600 },
    soilPH: 5.9,
    soilMoisture: 60,
    terrain: 'sloped',
    notes: 'Leaf miner alert active. Applied neem oil on 2023-10-12.',
    harvestDate: daysAgo(2),
    freshnessWindowDays: 14,
    imageUrl: `https://placehold.co/600x400/d4e2d4/1b5e20?text=Coconut`,
  },
  {
    id: 'L-3-BANA-24',
    farmerId: 'F-1026',
    name: 'River Plot',
    crop: 'Banana',
    sizeAcres: 0.8,
    soilType: 'Loamy',
    irrigation: 'Rainfed',
    healthScore: 45,
    lastScanDate: '2023-09-28',
    location: 'Block C',
    pestAlertLevel: 'high',
    status: 'active',
    gps: { lat: 10.7800, lon: 76.6500 },
    soilPH: 6.2,
    soilMoisture: 85,
    terrain: 'mixed',
    notes: 'Prone to flooding during heavy rains. Health score low due to recent potassium deficiency.',
    harvestDate: daysAgo(10),
    freshnessWindowDays: 7,
    imageUrl: `https://placehold.co/600x400/fcf876/1b5e20?text=Banana`,
  },
   {
    id: 'L-4-TOMATO-24',
    farmerId: 'F-1024',
    name: 'South Plot',
    crop: 'Tomato',
    sizeAcres: 1.5,
    soilType: 'Loamy',
    irrigation: 'Drip',
    healthScore: 92,
    lastScanDate: daysAgo(3),
    location: 'Block D',
    pestAlertLevel: 'none',
    status: 'active',
    gps: { lat: 10.7750, lon: 76.6550 },
    soilPH: 6.5,
    soilMoisture: 70,
    terrain: 'flat',
    notes: 'Excellent yield this season. Organic tomatoes.',
    harvestDate: daysAgo(1),
    freshnessWindowDays: 10,
    imageUrl: `https://placehold.co/600x400/ff6b6b/1b5e20?text=Tomato`,
  }
];

export const MOCK_ALERTS: PestAlert[] = [
  {
    id: 'A-1',
    pestName: 'Leaf Miner',
    reportedCount: 12,
    radiusKm: 12,
    severity: 'medium',
    affectedCrop: 'Coconut',
  },
];

export const MOCK_PEST_LOCATIONS: PestLocationData[] = [
  // Cluster around Palakkad
  { latitude: 10.7867, longitude: 76.6548, pestType: 'Leaf Miner', weight: 2, date: new Date(Date.now() - 86400000 * 2).toISOString().split('T')[0] },
  { latitude: 10.79, longitude: 76.66, pestType: 'Leaf Miner', weight: 3, date: new Date(Date.now() - 86400000 * 3).toISOString().split('T')[0] },
  { latitude: 10.78, longitude: 76.65, pestType: 'Stem Borer', weight: 1, date: new Date(Date.now() - 86400000 * 5).toISOString().split('T')[0] },
  { latitude: 10.80, longitude: 76.64, pestType: 'Leaf Miner', weight: 2, date: new Date(Date.now() - 86400000 * 1).toISOString().split('T')[0] },

  // Cluster near Thrissur
  { latitude: 10.5276, longitude: 76.2144, pestType: 'Stem Borer', weight: 4, date: new Date(Date.now() - 86400000 * 6).toISOString().split('T')[0] },
  { latitude: 10.53, longitude: 76.22, pestType: 'Stem Borer', weight: 3, date: new Date(Date.now() - 86400000 * 8).toISOString().split('T')[0] },
  { latitude: 10.52, longitude: 76.21, pestType: 'Aphids', weight: 1, date: new Date(Date.now() - 86400000 * 10).toISOString().split('T')[0] },
  
  // Spread out points
  { latitude: 10.6, longitude: 76.4, pestType: 'Leaf Miner', weight: 1, date: new Date(Date.now() - 86400000 * 15).toISOString().split('T')[0] },
  { latitude: 10.9, longitude: 76.5, pestType: 'Aphids', weight: 2, date: new Date(Date.now() - 86400000 * 20).toISOString().split('T')[0] },
  { latitude: 10.7, longitude: 76.1, pestType: 'Stem Borer', weight: 1, date: new Date(Date.now() - 86400000 * 25).toISOString().split('T')[0] },

  // Very old data point
  { latitude: 10.75, longitude: 76.3, pestType: 'Leaf Miner', weight: 5, date: new Date(Date.now() - 86400000 * 40).toISOString().split('T')[0] },
];

export const MOCK_SCHEMES: Scheme[] = [
  {
    id: 'S-1',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    category: 'Insurance',
    level: 'Central',
    shortDescription: 'Provides comprehensive insurance coverage against crop failure, helping to stabilize the income of farmers.',
    keyBenefit: 'Insurance against crop loss',
    eligibilitySummary: 'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas are eligible.',
    fullDescription: 'PMFBY is the government-sponsored crop insurance scheme that integrates multiple stakeholders on a single platform. It aims to provide a more efficient and effective crop insurance claim process for farmers.',
    benefitsList: ['Comprehensive risk coverage from pre-sowing to post-harvest losses.', 'Low premium rates for farmers (2% for Kharif, 1.5% for Rabi, 5% for commercial crops).', 'Use of technology like drones and satellite imagery for quick and accurate crop loss assessment.'],
    documentsList: ['Land records (RoR, Patta)', 'Aadhaar card', 'Bank passbook', 'Crop sowing certificate'],
    applicationProcess: ['Contact your nearest bank, CSC, or agriculture office.', 'Fill the application form and submit necessary documents.', 'Premium is deducted from the bank account.'],
    officialLink: 'https://pmfby.gov.in/',
    isPotentiallyEligible: true,
    cropTags: ['Paddy (Rice)', 'Wheat', 'Coconut'],
    source: 'Ministry of Agriculture',
    lastUpdated: '2023-10-01',
  },
  {
    id: 'S-2',
    name: 'PM-Kisan Samman Nidhi',
    category: 'Income Support',
    level: 'Central',
    shortDescription: 'Provides income support of ₹6,000 per year in three equal installments to all land-holding farmer families.',
    keyBenefit: '₹6,000 per year',
    eligibilitySummary: 'All landholding farmer families with cultivable landholding in their names are eligible.',
    fullDescription: 'An initiative by the government of India that provides minimum income support of up to ₹6,000 per year to all small and marginal farmers.',
    benefitsList: ['Direct income support transferred to bank accounts.', 'Financial stability for small farming households.', 'Helps in procuring various inputs for agriculture.'],
    documentsList: ['Aadhaar card', 'Citizenship certificate', 'Landholding papers', 'Bank account details'],
    applicationProcess: ['Register through the official PM-Kisan portal or at the nearest CSC.', 'Provide details like Aadhaar number and land records.', 'The amount is directly credited to the registered bank account.'],
    officialLink: 'https://pmkisan.gov.in/',
    isPotentiallyEligible: true,
    source: 'Ministry of Agriculture',
    lastUpdated: '2023-09-15',
  },
  {
    id: 'S-3',
    name: 'Kerala State Coconut Development Scheme',
    category: 'Crop-Specific',
    level: 'State',
    state: 'Kerala',
    shortDescription: 'Promotes scientific cultivation and productivity enhancement of coconut palms in Kerala.',
    keyBenefit: 'Subsidy for fertilizers & saplings',
    eligibilitySummary: 'Farmers in Kerala cultivating coconut trees, with a valid registration at the local Krishi Bhavan.',
    fullDescription: 'This scheme focuses on rejuvenating the coconut sector in Kerala by providing financial assistance for quality planting materials, fertilizers, and pest control measures.',
    benefitsList: ['50% subsidy on high-yielding coconut saplings.', 'Financial aid for integrated nutrient and pest management.', 'Support for setting up drip irrigation systems.'],
    documentsList: ['Krishi Bhavan Farmer ID', 'Land tax receipt', 'Soil Health Card'],
    applicationProcess: ['Submit an application at your local Krishi Bhavan.', 'An officer will inspect the plot.', 'Subsidy amount is disbursed through the bank account.'],
    officialLink: '#',
    isPotentiallyEligible: true,
    cropTags: ['Coconut'],
    source: 'Kerala Dept of Agriculture',
    lastUpdated: '2023-10-20',
  },
  {
    id: 'S-4',
    name: 'Kisan Credit Card (KCC) Scheme',
    category: 'Credit / Loan',
    level: 'Central',
    shortDescription: 'Provides farmers with timely access to credit for their cultivation and other needs in a simple and hassle-free manner.',
    keyBenefit: 'Low-interest credit access',
    eligibilitySummary: 'All farmers, including individuals, joint borrowers who are owner cultivators, tenant farmers, and SHGs are eligible.',
    fullDescription: 'The KCC scheme is a credit scheme introduced by Indian banks. This model scheme was prepared by NABARD on the recommendations of the R.V.GUPTA committee to provide term loans for agricultural needs.',
    benefitsList: ['Flexible repayment options.', 'Minimal documentation.', 'Credit available for up to 3 years.', 'Loan amount can be used for crop production, post-harvest expenses, and consumption requirements.'],
    documentsList: ['Completed application form', 'Identity proof (Aadhaar, PAN card)', 'Address proof', 'Land documents'],
    applicationProcess: ['Visit the nearest bank branch.', 'Fill out the KCC application form.', 'The bank will assess your eligibility and issue the card.'],
    officialLink: '#',
    isPotentiallyEligible: false,
    source: 'Dept. of Financial Services',
    lastUpdated: '2023-08-01',
  },
];

// Helper to get today's date in YYYY-MM-DD
const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

export const MOCK_ACTIVITIES: Activity[] = [
  { id: 'ACT-1', date: today, time: '09:00 AM', type: 'alert', label: 'Pest Alert: Leaf Miner', status: 'pending', details: 'Detected in North Field. Recommended: Neem Oil spray.', landId: 'L-1' },
  { id: 'ACT-2', date: today, time: '11:30 AM', type: 'fertilizer', label: 'Apply Urea (Split 2)', status: 'pending', details: 'North Field - 50kg bag required.', landId: 'L-1' },
  { id: 'ACT-3', date: yesterday, time: '04:30 PM', type: 'scan', label: 'Health Scan: North Field', status: 'completed', details: 'Health Score: 85%. No issues found.', landId: 'L-1' },
  { id: 'ACT-4', date: yesterday, time: '08:00 AM', type: 'irrigation', label: 'Drip Irrigation Maintenance', status: 'completed', details: 'East Grove filters cleaned.', landId: 'L-2' },
  { id: 'ACT-5', date: '2023-10-20', time: '10:00 AM', type: 'market', label: 'Rice Price Check', status: 'completed', details: 'Market trend analysis checked. Price stable.' },
  { id: 'ACT-6', date: '2023-10-18', time: '02:00 PM', type: 'scheme', label: 'PM-Kisan Application', status: 'pending', details: 'Submitted, verification pending at Block Office.' },
  { id: 'ACT-7', date: '2023-10-15', time: '07:00 AM', type: 'planting', label: 'Sowing: Paddy', status: 'completed', details: 'North Field sowing completed.' },
  { id: 'ACT-8', date: '2023-10-10', time: '06:00 AM', type: 'pesticide', label: 'Preventive Spray', status: 'completed', details: 'Banana plantation - River Plot.' },
];

export const MOCK_MARKET_DATA: MarketCommodity[] = [
  { id: 'M-1', commodity: 'Paddy (Dhan)', market: 'Palakkad Mandi', currentPrice: 2250, previousPrice: 2100, priceChange: 7.1, trend: 'rising', volume: 140, lastUpdated: new Date().toISOString(), source: 'AGMARKNET' },
  { id: 'M-2', commodity: 'Coconut', market: 'Kozhikode', currentPrice: 3200, previousPrice: 3250, priceChange: -1.5, trend: 'falling', volume: 85, lastUpdated: new Date().toISOString(), source: 'AGMARKNET' },
  { id: 'M-3', commodity: 'Arecanut', market: 'Malappuram', currentPrice: 14500, previousPrice: 14500, priceChange: 0, trend: 'stable', volume: 20, lastUpdated: new Date(Date.now() - 3600000).toISOString(), source: 'State Board' },
  { id: 'M-4', commodity: 'Banana (Nendran)', market: 'Thrissur', currentPrice: 3800, previousPrice: 3600, priceChange: 5.5, trend: 'rising', volume: 210, lastUpdated: new Date().toISOString(), source: 'AGMARKNET' },
  { id: 'M-5', commodity: 'Black Pepper', market: 'Idukki', currentPrice: 48000, previousPrice: 48500, priceChange: -1.0, trend: 'falling', volume: 15, lastUpdated: new Date(Date.now() - 1800000).toISOString(), source: 'Spices Board' },
  { id: 'M-6', commodity: 'Rubber', market: 'Kottayam', currentPrice: 16500, previousPrice: 16200, priceChange: 1.8, trend: 'rising', volume: 300, lastUpdated: new Date().toISOString(), source: 'Rubber Board' },
  { id: 'M-7', commodity: 'Tomato', market: 'Palakkad', currentPrice: 1800, previousPrice: 2200, priceChange: -18.2, trend: 'falling', volume: 500, lastUpdated: new Date().toISOString(), source: 'AGMARKNET' },
  { id: 'M-8', commodity: 'Ginger', market: 'Wayanad', currentPrice: 6500, previousPrice: 6400, priceChange: 1.5, trend: 'stable', volume: 45, lastUpdated: new Date(Date.now() - 7200000).toISOString(), source: 'AGMARKNET' },
];

export const MOCK_COMMODITY_MARKET_DATA: CommodityMarketData = {
  'Paddy (Rice)': [
    { marketName: 'Palakkad Mandi', location: 'Palakkad, Kerala', minPrice: 2150, maxPrice: 2300, modalPrice: 2250, lastUpdated: new Date().toISOString() },
    { marketName: 'Thrissur Market', location: 'Thrissur, Kerala', minPrice: 2180, maxPrice: 2350, modalPrice: 2280, lastUpdated: new Date().toISOString() },
    { marketName: 'Alathur Rice Market', location: 'Alathur, Kerala', minPrice: 2100, maxPrice: 2250, modalPrice: 2200, lastUpdated: new Date().toISOString() },
  ],
  'Coconut': [
    { marketName: 'Kozhikode Main Market', location: 'Kozhikode, Kerala', minPrice: 3100, maxPrice: 3300, modalPrice: 3200, lastUpdated: new Date().toISOString() },
    { marketName: 'Tirur Coconut Exchange', location: 'Malappuram, Kerala', minPrice: 3150, maxPrice: 3350, modalPrice: 3250, lastUpdated: new Date().toISOString() },
  ],
  'Tomato': [
    { marketName: 'Palakkad Mandi', location: 'Palakkad, Kerala', minPrice: 1700, maxPrice: 2000, modalPrice: 1800, lastUpdated: new Date().toISOString() },
    { marketName: 'Ernakulam Market', location: 'Ernakulam, Kerala', minPrice: 1900, maxPrice: 2300, modalPrice: 2100, lastUpdated: new Date().toISOString() },
    { marketName: 'Wayanad Veg Market', location: 'Wayanad, Kerala', minPrice: 1600, maxPrice: 1950, modalPrice: 1750, lastUpdated: new Date().toISOString() },
  ],
  'Banana': [
     { marketName: 'Thrissur Market', location: 'Thrissur, Kerala', minPrice: 3600, maxPrice: 4000, modalPrice: 3800, lastUpdated: new Date().toISOString() },
     { marketName: 'Adimali Market', location: 'Idukki, Kerala', minPrice: 3500, maxPrice: 3900, modalPrice: 3700, lastUpdated: new Date().toISOString() },
  ]
};

export const MOCK_MSP_DATA: CommodityMSPData = {
  'Paddy (Rice)': [
    { year: '2021-22', price: 1940, procurementAgency: 'FCI' },
    { year: '2022-23', price: 2040, procurementAgency: 'FCI' },
    { year: '2023-24', price: 2183, procurementAgency: 'FCI' },
  ],
  'Coconut': [
    { year: '2022', price: 3200, procurementAgency: 'NAFED' },
    { year: '2023', price: 3375, procurementAgency: 'NAFED' },
  ]
};

export const MOCK_SALES_HISTORY: SaleRecord[] = [
  { id: 'SALE-1', date: '2023-04-15', commodity: 'Paddy (Rice)', quantityKg: 2500, pricePerQuintal: 2150, market: 'Palakkad Mandi' },
  { id: 'SALE-2', date: '2023-09-20', commodity: 'Paddy (Rice)', quantityKg: 3000, pricePerQuintal: 2200, market: 'Thrissur Market' },
  { id: 'SALE-3', date: '2023-08-05', commodity: 'Coconut', quantityKg: 800, pricePerQuintal: 3100, market: 'Kozhikode Main Market' },
  { id: 'SALE-4', date: '2023-06-10', commodity: 'Banana', quantityKg: 500, pricePerQuintal: 3500, market: 'Thrissur Market' },
];

export const MOCK_ORDERS: Order[] = [
  { id: 'ORD-001', customerName: 'Anjali Menon', customerLocation: 'Thrissur, Kerala', crop: 'Paddy (Rice)', quantityKg: 500, status: 'pending', timestamp: new Date().toISOString(), notes: 'Need high-quality rice for a wedding feast.' },
  { id: 'ORD-002', customerName: 'Vikram Singh', customerLocation: 'Coimbatore, TN', crop: 'Coconut', quantityKg: 200, status: 'pending', timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 'ORD-003', customerName: 'Priya Sharma', customerLocation: 'Kochi, Kerala', crop: 'Banana', quantityKg: 150, status: 'approved', timestamp: new Date(Date.now() - 86400000).toISOString(), notes: 'For local shop distribution.' },
  { id: 'ORD-004', customerName: 'Deepak Patel', customerLocation: 'Palakkad, Kerala', crop: 'Paddy (Rice)', quantityKg: 1200, status: 'approved', timestamp: new Date(Date.now() - 172800000).toISOString() },
  { id: 'ORD-005', customerName: 'Suresh Gopi', customerLocation: 'Kottayam, Kerala', crop: 'Coconut', quantityKg: 300, status: 'rejected', timestamp: new Date(Date.now() - 259200000).toISOString(), notes: 'Logistics issue, could not fulfill.' },
];

export const MOCK_NOTIFICATIONS: MarketplaceNotification[] = [
    { id: 'NOTIF-1', type: 'order', message: 'New order #ORD-001 received from Anjali Menon.', timestamp: new Date().toISOString() },
    { id: 'NOTIF-2', type: 'order', message: 'New order #ORD-002 received from Vikram Singh.', timestamp: new Date(Date.now() - 3600000).toISOString() },
    { id: 'NOTIF-3', type: 'system', message: 'Marketplace will be down for maintenance tonight at 2 AM.', timestamp: new Date(Date.now() - 7200000).toISOString() },
    { id: 'NOTIF-4', type: 'order', message: 'You approved order #ORD-003.', timestamp: new Date(Date.now() - 86400000).toISOString() },
    { id: 'NOTIF-5', type: 'subscription', message: 'New subscription request from "Kochi Organics".', timestamp: new Date(Date.now() - 120000).toISOString() },
];

export const MOCK_CONSUMER_NOTIFICATIONS: ConsumerNotification[] = [
  { id: 'CNO-1', type: 'delivery', title: 'Out for Delivery!', message: 'Your order #KS-ORD-1028 is on its way and will arrive today.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), isRead: false },
  { id: 'CNO-2', type: 'order', title: 'Order Confirmed', message: 'Your order for fresh coconuts from Sita Devi has been confirmed.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(), isRead: false },
  { id: 'CNO-3', type: 'promo', title: 'Special Offer on Mangoes', message: 'This week only: Get 15% off on fresh Alphonso mangoes.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), isRead: false },
  { id: 'CNO-4', type: 'subscription', title: 'Subscription Paused', message: 'Your weekly tomato subscription has been paused as requested.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(), isRead: true },
  { id: 'CNO-5', type: 'order', title: 'Order Delivered', message: 'Your order #KS-ORD-1025 has been successfully delivered.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString(), isRead: true },
  { id: 'CNO-6', type: 'system', title: 'Welcome to Krishi Sakhi!', message: 'We are excited to connect you with the best local farmers.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7).toISOString(), isRead: true },
];


export const MOCK_SUBSCRIPTIONS: Subscription[] = [
    { 
        id: 'SUB-001',
        consumerId: 'C-2048',
        consumerName: 'Kochi Organics', 
        consumerLocation: 'Ernakulam, KL',
        items: [{ crop: 'Tomato', quantityKg: 20 }, { crop: 'Banana', quantityKg: 15 }],
        frequency: 'weekly', 
        startDate: '2023-09-01',
        nextDelivery: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
        status: 'active',
        type: 'Custom Crop Subscription',
    },
    { 
        id: 'SUB-002',
        consumerId: 'C-9999', // Belongs to another consumer
        consumerName: 'The Veggie Box', 
        consumerLocation: 'Thrissur, KL',
        items: [{ crop: 'Paddy (Rice)', quantityKg: 50 }, { crop: 'Coconut', quantityKg: 30 }],
        frequency: 'monthly', 
        startDate: '2023-08-15',
        nextDelivery: new Date(Date.now() + 86400000 * 12).toISOString().split('T')[0],
        status: 'active',
        type: 'Fixed Monthly Basket',
        notes: 'Please provide only export-quality coconuts.'
    },
    { 
        id: 'SUB-003', 
        consumerId: 'C-2048',
        consumerName: 'Fresh Farms Co-op', 
        consumerLocation: 'Coimbatore, TN',
        items: [{ crop: 'Tomato', quantityKg: 100 }],
        frequency: 'bi-weekly', 
        startDate: '2023-10-01',
        nextDelivery: new Date(Date.now() + 86400000 * 9).toISOString().split('T')[0],
        status: 'paused',
        type: 'Custom Crop Subscription',
    },
    { 
        id: 'SUB-004', 
        consumerId: 'C-8888', // Belongs to another consumer
        consumerName: 'City Supermarket', 
        consumerLocation: 'Palakkad, KL',
        items: [{ crop: 'Banana', quantityKg: 50 }, { crop: 'Paddy (Rice)', quantityKg: 200 }],
        frequency: 'weekly', 
        startDate: new Date().toISOString().split('T')[0],
        nextDelivery: new Date(Date.now() + 86400000 * 7).toISOString().split('T')[0],
        status: 'pending approval',
        type: 'Fixed Monthly Basket',
        notes: 'Urgent requirement for our new organic section.'
    },
];


export const TRANSLATIONS: LanguageDictionary = {
  welcome: { en: 'Welcome back', ml: 'സ്വാഗതം', hi: 'वाപसी पर स्वागत है', bn: 'স্বাগতম', ta: 'மீண்டும் வரவேற்கிறோம்', te: 'తిరిగి స్వాగతం' },
  dashboard: { en: 'Dashboard', ml: 'ഡാഷ്ബോർഡ്', hi: 'डैशबोर्ड', bn: 'ড্যাশবোর্ড', ta: 'டாஷ்போர்டு', te: 'డాష్‌బోర్డ్' },
  lands: { en: 'Land Management', ml: 'ഭൂമി ব্যবস্থাপনা', hi: 'भूमि प्रबंधन', bn: 'জমি ব্যবস্থাপনা', ta: 'நில மேலாண்மை', te: 'భూమి నిర్వహణ' },
  market: { en: 'Marketplace', ml: 'വിപണി', hi: 'बाज़ार', bn: 'বাজার', ta: 'சந்தை', te: 'మార్కెట్' },
  insights: { en: 'Market Insights', ml: 'വിപണി വിവരങ്ങൾ', hi: 'बाज़ार की जानकारी', bn: 'বাজারের তথ্য', ta: 'சந்தை நுண்ணறிவு', te: 'మార్కెట్ అంతర్దృష్టులు' },
  chat: { en: 'AI Assistant', ml: 'AI സഹായം', hi: 'AI सहायक', bn: 'AI সহকারী', ta: 'AI உதவியாளர்', te: 'AI సహాయకుడు' },
  schemes: { en: 'Govt. Schemes', ml: 'സർക്കാർ പദ്ധതികൾ', hi: 'सरकारी योजनाएं', bn: 'সরকারি প্রকল্প', ta: 'அரசு திட்டங்கள்', te: 'ప్రభుత్వ పథకాలు' },
  scan: { en: 'Check Health', ml: 'ആരോഗ്യം പരിശോധിക്കുക', hi: 'स्वास्थ्य जाँचें', bn: 'স্বাস্থ্য পরীক্ষা', ta: 'உடல்நலம் சரிபார்க்கவும்', te: 'ఆరోగ్యాన్ని తనిఖీ చేయండి' },
  sell: { en: 'Sell Produce', ml: 'വിള വിൽക്കുക', hi: 'उपज बेचें', bn: 'ফসল বিক্রি', ta: 'பொருளை விற்கவும்', te: 'ఉత్పత్తిని అమ్మండి' },
  logout: { en: 'Logout', ml: 'പുറത്തുകടക്കുക', hi: 'लॉग आउट', bn: 'লগ আউট', ta: 'வெளியேறு', te: 'లాగ్ అవుట్' },
  askAI: { en: 'Ask AI', ml: 'AI-യോട് ചോദിക്കുക', hi: 'AI से पूछें', bn: 'AI কে জিজ্ঞাসা করুন', ta: 'AIயிடம் கேளுங்கள்', te: 'AIని అడగండి' },
  aiInsights: { en: 'AI Insights', ml: 'AI ഉൾക്കാഴ്ചകൾ', hi: 'एआई अंतर्दृष्टि', bn: 'এআই অন্তর্দৃষ্টি', ta: 'AI நுண்ணறிவு', te: 'AI అంతర్దృష్టులు' },
  
  // Sidebar
  activity: { en: 'Activity', ml: 'പ്രവർത്തനം', hi: 'गतिविधि', bn: 'কার্যকলাপ', ta: 'செயல்பாடு', te: 'కార్యాచరణ' },
  profile: { en: 'Farmer Profile', ml: 'കർഷക പ്രൊഫൈൽ', hi: 'किसान प्रोफ़ाइल', bn: 'কৃষক প্রোফাইল', ta: 'விவசாயி சுயவிவரம்', te: 'రైతు ప్రొఫైల్' },

  // ProfilePage
  editProfile: { en: 'Edit Profile', ml: 'പ്രൊഫൈൽ എഡിറ്റുചെയ്യുക', hi: 'प्रोफ़ाइल संपादित करें', bn: 'প্রোফাইল সম্পাদনা করুন', ta: 'சுயவிவரத்தைத் திருத்து', te: 'ప్రొఫైల్‌ను సవరించండి' },
  fullName: { en: 'Full Name', ml: 'മുഴുവൻ പേര്', hi: 'पूरा नाम', bn: 'পুরো নাম', ta: 'முழு பெயர்', te: 'పూర్తి పేరు' },
  location: { en: 'Location / Region', ml: 'സ്ഥലം / പ്രദേശം', hi: 'स्थान / क्षेत्र', bn: 'অবস্থান / অঞ্চল', ta: 'இடம் / பகுதி', te: 'స్థానం / ప్రాంతం' },
  experience: { en: 'Years of Experience', ml: 'പ്രവൃത്തിപരിചയം', hi: 'अनुभव के वर्ष', bn: 'অভিজ্ঞতার বছর', ta: 'அனுபவ ஆண்டுகள்', te: 'సంవత్సరాల అనుభవం' },
  preferredLanguage: { en: 'Preferred Language', ml: 'ഇഷ്ടമുള്ള ഭാഷ', hi: 'पसंदीदा भाषा', bn: 'পছন্দের ভাষা', ta: 'விருப்பமான மொழி', te: 'ఇష్టమైన భాష' },
  saveChanges: { en: 'Save Changes', ml: 'മാറ്റങ്ങൾ സംരക്ഷിക്കുക', hi: 'परिवर्तन सहेजें', bn: 'পরিবর্তন সংরক্ষণ করুন', ta: 'மாற்றங்களைச் சேமி', te: 'మార్పులను భద్రపరచు' },
  saving: { en: 'Saving...', ml: 'സംരക്ഷിക്കുന്നു...', hi: 'सहेज रहा है...', bn: 'সংরক্ষণ করা হচ্ছে...', ta: 'சேமிக்கப்படுகிறது...', te: 'సేవ్ చేస్తోంది...' },
  profileUpdated: { en: 'Profile updated successfully!', ml: 'പ്രൊഫൈൽ വിജയകരമായി അപ്ഡേറ്റ് ചെയ്തു!', hi: 'प्रोफ़ाइल सफलतापूर्वक अपडेट किया गया!', bn: 'প্রোফাইল সফলভাবে আপডেট করা হয়েছে!', ta: 'சுயவிவரம் வெற்றிகரமாக புதுப்பிக்கப்பட்டது!', te: 'ప్రొఫైల్ విజయవంతంగా నవీకరించబడింది!' },
  trustScore: { en: 'Trust Score', ml: 'വിശ്വാസ്യത സ്കോർ', hi: 'विश्वास स्कोर', bn: 'ট্রাস্ট স্কোর', ta: 'நம்பிக்கை மதிப்பெண்', te: 'ట్రస్ట్ స్కోర్' },
  certifications: { en: 'Certifications & IDs', ml: 'സർട്ടിഫിക്കേഷനുകളും ഐഡികളും', hi: 'प्रमाणन और आईडी', bn: 'সার্টিফিকেশন এবং আইডি', ta: 'சான்றிதழ்கள் மற்றும் ஐடிகள்', te: 'ధృవపత్రాలు & IDలు' },

  // MarketInsightsPage
  marketInsightsDescription: { en: 'Compare real-time prices across different mandis.', ml: 'വിവിധ മണ്ഡികളിലെ തത്സമയ വിലകൾ താരതമ്യം ചെയ്യുക.', hi: 'విभिन्न मंडियों में वास्तविक समय की कीमतों की तुलना करें।', bn: 'বিভিন্ন মান্ডিতে রিয়েল-টাইম মূল্যের তুলনা করুন।', ta: 'பல்வேறு மண்டிகளில் நிகழ்நேர விலைகளை ஒப்பிடுக.', te: 'వివిధ మార్కెట్లలో నిజ-సమయ ధరలను సరిపోల్చండి.' },
  selectACommodity: { en: '-- Select a Commodity --', ml: '-- ഒരു ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക --', hi: '-- एक वस्तु चुनें --', bn: '-- একটি পণ্য নির্বাচন করুন --', ta: '-- ஒரு பொருளைத் தேர்ந்தெடுக்கவும் --', te: '-- ఒక వస్తువును ఎంచుకోండి --' },
  allCommodities: { en: 'All Commodities', ml: 'എല്ലാ ഉൽപ്പന്നങ്ങളും', hi: 'सभी वस्तुएं', bn: 'সমস্ত পণ্য', ta: 'அனைத்து பொருட்களும்', te: 'అన్ని వస్తువులు' },
  localMarket: { en: 'Local Market', ml: 'പ്രാദേശിക വിപണി', hi: 'स्थानीय बाजार', bn: 'স্থানীয় বাজার', ta: 'உள்ளூர் சந்தை', te: 'స్థానిక మార్కెట్' },
  govtMSP: { en: 'Government MSP', ml: 'സർക്കാർ MSP', hi: 'सरकारी एमएसपी', bn: 'সরকারি এমএসপি', ta: 'அரசு MSP', te: 'ప్రభుత్వ MSP' },
  yourSales: { en: 'Your Sales', ml: 'നിങ്ങളുടെ വിൽപ്പന', hi: 'आपकी बिक्री', bn: 'আপনার বিক্রয়', ta: 'உங்கள் விற்பனை', te: 'మీ అమ్మకాలు' },
  noCommoditySelected: { en: 'No Commodity Selected', ml: 'ഉൽപ്പന്നം തിരഞ്ഞെടുത്തിട്ടില്ല', hi: 'कोई वस्तु नहीं चुनी गई', bn: 'কোনো পণ্য নির্বাচন করা হয়নি', ta: 'பொருள் எதுவும் தேர்ந்தெடுக்கப்படவில்லை', te: 'వస్తువు ఎంచుకోబడలేదు' },
  noCommoditySelectedDesc: { en: 'Please choose a commodity from the dropdown menu above to see live price comparisons from various markets.', ml: 'വിവിധ മാർക്കറ്റുകളിൽ നിന്നുള്ള തത്സമയ വില താരതമ്യം കാണാൻ മുകളിലുള്ള ഡ്രോപ്പ്ഡൗൺ മെനുവിൽ നിന്ന് ഒരു ഉൽപ്പന്നം തിരഞ്ഞെടുക്കുക.', hi: 'విभिन्न बाजारों से लाइव मूल्य तुलना देखने के लिए कृपया ऊपर दिए गए ड्रॉपडाउन मेनू से एक वस्तु चुनें।', bn: 'বিভিন্ন বাজার থেকে লাইভ মূল্যের তুলনা দেখতে অনুগ্রহ করে উপরের ড্রপডাউন মেনু থেকে একটি পণ্য চয়ন করুন।', ta: 'பல்வேறு சந்தைகளில் இருந்து நேரடி விலை ஒப்பீடுகளைக் காண, மேலே உள்ள கீழ்தோன்றும் மெனுவிலிருந்து ஒரு பொருளைத் தேர்ந்தெடுக்கவும்.', te: 'వివిధ మార్కెట్ల నుండి ప్రత్యక్ష ధరల పోలికలను చూడటానికి దయచేసి ఎగువ డ్రాప్‌డౌన్ మెను నుండి ఒక వస్తువును ఎంచుకోండి.' },
  modalPrice: { en: 'Modal Price', ml: 'മോഡൽ വില', hi: 'मॉडल मूल्य', bn: 'মডেল মূল্য', ta: 'மாதிரி விலை', te: 'మోడల్ ధర' },
  minPrice: { en: 'Min Price', ml: 'കുറഞ്ഞ വില', hi: 'न्यूनतम मूल्य', bn: 'সর্বনিম্ন মূল্য', ta: 'குறைந்தபட்ச விலை', te: 'కనిష్ట ధర' },
  maxPrice: { en: 'Max Price', ml: ' കൂടിയ വില', hi: 'अधिकतम मूल्य', bn: 'সর্বাধিক মূল্য', ta: 'அதிகபட்ச விலை', te: 'గరిష్ట ధర' },

  // Marketplace Orders
  orders: { en: 'Orders', ml: 'ഓർഡറുകൾ', hi: 'आदेश', bn: 'অর্ডার', ta: 'ஆர்டர்கள்', te: 'ఆర్డర్లు' },
  notifications: { en: 'Notifications', ml: 'അറിയിപ്പുകൾ', hi: 'सूचनाएं', bn: 'বিজ্ঞপ্তি', ta: 'அறிவிப்புகள்', te: 'ప్రకటనలు' },
  approve: { en: 'Approve', ml: 'അംഗീകരിക്കുക', hi: 'अनुमोदन', bn: 'অনুমোদন', ta: 'ஒப்புதல்', te: 'ఆమోదించండి' },
  reject: { en: 'Reject', ml: 'നിരസിക്കുക', hi: 'अस्वीकार', bn: 'প্রত্যাখ্যান', ta: 'நிராகரி', te: 'తిరస్కరించు' },
  listingAndInsights: { en: 'Listing & Insights', ml: 'ലിസ്റ്റിംഗും സ്ഥിതിവിവരക്കണക്കുകളും', hi: 'लिस्टिंग और अंतर्दृष्टि', bn: 'তালিকা এবং অন্তর্দৃষ্টি', ta: 'பட்டியல் மற்றும் நுண்ணறிவு', te: 'లిస్టింగ్ & అంతర్దృష్టులు' },
  ordersAndNotifications: { en: 'Orders & Notifications', ml: 'ഓർഡറുകളും അറിയിപ്പുകളും', hi: 'आदेश और सूचनाएं', bn: 'অর্ডার এবং বিজ্ঞপ্তি', ta: 'ஆர்டர்கள் మరియు அறிவிப்புகள்', te: 'ఆర్డర్లు & నోటిఫికషన్‌లు' },
  subscriptions: { en: 'My Subscriptions', ml: 'എന്റെ സബ്സ്ക്രിപ്ഷനുകൾ', hi: 'मेरी सदस्यताएँ', bn: 'আমার সাবস্ক্রিপশন', ta: 'எனது சந்தாக்கள்', te: 'నా చందాలు' },
};