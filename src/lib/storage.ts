import { ActivityEntry, UserProfile, DailyLog } from './types';
import { format } from 'date-fns';

const KEYS = {
  ENTRIES: 'ecotrack_entries',
  PROFILE: 'ecotrack_profile',
};

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

// ─── Activity Entries ───────────────────────────────────────────────

export function getAllEntries(): ActivityEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(KEYS.ENTRIES);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEntry(entry: ActivityEntry): void {
  if (!isBrowser()) return;
  const entries = getAllEntries();
  entries.push(entry);
  localStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
}

export function deleteEntry(id: string): void {
  if (!isBrowser()) return;
  const entries = getAllEntries().filter((e) => e.id !== id);
  localStorage.setItem(KEYS.ENTRIES, JSON.stringify(entries));
}

export function getEntriesForDate(date: string): ActivityEntry[] {
  return getAllEntries().filter((e) => e.date === date);
}

export function getEntriesForMonth(year: number, month: number): ActivityEntry[] {
  const prefix = `${year}-${String(month).padStart(2, '0')}`;
  return getAllEntries().filter((e) => e.date.startsWith(prefix));
}

export function getEntriesForLast7Days(): ActivityEntry[] {
  const entries = getAllEntries();
  const today = new Date();
  const cutoff = new Date();
  cutoff.setDate(today.getDate() - 6);
  cutoff.setHours(0, 0, 0, 0);
  return entries.filter((e) => new Date(e.date) >= cutoff);
}

// ─── Daily Logs ─────────────────────────────────────────────────────

export function getDailyLog(date: string): DailyLog {
  const entries = getEntriesForDate(date);
  const totalEmissions = entries.reduce((sum, e) => sum + e.emissions, 0);
  return { date, entries, totalEmissions };
}

export function getWeeklyData() {
  const last7 = getEntriesForLast7Days();
  const days: Record<string, { transport: number; food: number; energy: number; shopping: number; waste: number }> = {};

  // Initialize last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = format(d, 'yyyy-MM-dd');
    days[key] = { transport: 0, food: 0, energy: 0, shopping: 0, waste: 0 };
  }

  for (const entry of last7) {
    if (days[entry.date]) {
      days[entry.date][entry.category] += entry.emissions;
    }
  }

  return Object.entries(days).map(([date, cats]) => ({
    day: format(new Date(date), 'EEE'),
    date,
    ...cats,
    total: Object.values(cats).reduce((a, b) => a + b, 0),
  }));
}

export function getCategoryTotals(entries: ActivityEntry[]) {
  const totals: Record<string, number> = {
    transport: 0,
    food: 0,
    energy: 0,
    shopping: 0,
    waste: 0,
  };
  for (const e of entries) {
    totals[e.category] = (totals[e.category] || 0) + e.emissions;
  }
  return totals;
}

// ─── User Profile ────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  name: 'Eco Warrior',
  location: 'India',
  monthlyGoal: 150,
  joinDate: new Date().toISOString(),
  streakDays: 0,
  totalReduced: 0,
  badges: [],
};

export function getProfile(): UserProfile {
  if (!isBrowser()) return DEFAULT_PROFILE;
  try {
    const raw = localStorage.getItem(KEYS.PROFILE);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: Partial<UserProfile>): void {
  if (!isBrowser()) return;
  const current = getProfile();
  localStorage.setItem(KEYS.PROFILE, JSON.stringify({ ...current, ...profile }));
}

export function updateStreak(): void {
  if (!isBrowser()) return;
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayEntries = getEntriesForDate(today);
  if (todayEntries.length === 0) return;
  const profile = getProfile();
  saveProfile({ streakDays: profile.streakDays + 1 });
}

// ─── Unique ID ───────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
