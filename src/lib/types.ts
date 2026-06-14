export type Category = 'transport' | 'food' | 'energy' | 'shopping' | 'waste';

export interface ActivityEntry {
  id: string;
  date: string; // ISO date string
  category: Category;
  subcategory: string;
  value: number; // e.g. km driven, kg of food
  unit: string;
  emissions: number; // kg CO2e
  note?: string;
}

export interface DailyLog {
  date: string;
  entries: ActivityEntry[];
  totalEmissions: number;
}

export interface UserProfile {
  name: string;
  location: string;
  monthlyGoal: number; // kg CO2e
  joinDate: string;
  streakDays: number;
  totalReduced: number;
  badges: string[];
}

export interface EmissionFactor {
  label: string;
  unit: string;
  kgCO2ePerUnit: number;
  icon: string;
  description: string;
}

export interface CategoryFactors {
  [subcategory: string]: EmissionFactor;
}

export interface WeeklyData {
  day: string;
  transport: number;
  food: number;
  energy: number;
  shopping: number;
  waste: number;
  total: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  monthlyEmissions: number;
  reduction: number;
  badges: string[];
}
