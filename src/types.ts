
export type AppStep = 
  | 'splash'
  | 'home'
  | 'hook' 
  | 'ques1' | 'ques2' | 'ques3' | 'ques4' | 'ques5'
  | 'analyzing' 
  | 'chat'
  | 'detail'
  | 'checkout'
  | 'success'
  | 'profile'
  | 'orders'
  | 'saved'
  | 'notifications'
  | 'support'
  | 'savings'
  | 'addresses';

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  address: string;
  onboardingCompleted: boolean;
  savingsToDate: number;
}

export interface SavedAddress {
  id: string;
  label: string; // e.g., 'Home', 'Office', 'Site 1'
  address: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  productId: string;
  productName: string;
  status: 'Confirmed' | 'Preparing' | 'Out for Delivery' | 'Delivered' | 'Ready for Pickup';
  date: string;
  total: number;
  qrCode: string;
}

export interface OnboardingAnswers {
  location: string;
  outageFrequency: string;
  loadPriority: string[];
  monthlySpend: string;
  primaryGoal: string;
}

export interface Appliance {
  name: string;
  count: number;
  avgWattage: number;
  hoursOfUse: number;
  icon?: string;
}

export interface ProductSetup {
  id: string;
  name: string;
  price: number;
  backupTime: string;
  powers: string[];
  tier: 'Budget' | 'Smart' | 'Premium';
  inverterKva: number;
  batteryCount: number;
  panelCount: number;
  description: string;
  image: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: Date;
  type?: 'text' | 'appliance-selection' | 'recommendation' | 'insight';
  data?: any;
}

export interface SolarSetup {
  inverterKva: number;
  batteryCount: number;
  batteryType: 'Tubular' | 'Lithium' | 'Gel';
  batteryAh: number;
  panelCount: number;
  panelWattage: number;
  totalCostEstimate: number; // in Naira
  monthlySavings: number; // in Naira
  paybackYears: number;
  appliancesCovered: string[];
}
