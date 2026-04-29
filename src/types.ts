
export type AppStep = 
  | 'hook' 
  | 'ques1' | 'ques2' | 'ques3' | 'ques4' | 'ques5'
  | 'analyzing' 
  | 'chat'
  | 'checkout'
  | 'success';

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
