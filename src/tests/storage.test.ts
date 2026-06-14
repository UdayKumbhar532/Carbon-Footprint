import {
  getAllEntries,
  saveEntry,
  deleteEntry,
  getEntriesForDate,
  getCategoryTotals,
  generateId,
  getProfile,
  saveProfile
} from '../lib/storage';
import { ActivityEntry } from '../lib/types';

describe('Storage Helpers', () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  test('should return empty entries initially', () => {
    expect(getAllEntries()).toEqual([]);
  });

  test('should save and retrieve entries', () => {
    const entry: ActivityEntry = {
      id: 'test-1',
      date: '2026-06-14',
      category: 'transport',
      subcategory: 'car_petrol',
      value: 10,
      emissions: 1.92,
      notes: 'Drive to office',
    };

    saveEntry(entry);
    expect(getAllEntries()).toHaveLength(1);
    expect(getAllEntries()[0]).toEqual(entry);
  });

  test('should delete entries by id', () => {
    const entry1: ActivityEntry = {
      id: 'test-1',
      date: '2026-06-14',
      category: 'transport',
      subcategory: 'car_petrol',
      value: 10,
      emissions: 1.92,
    };
    const entry2: ActivityEntry = {
      id: 'test-2',
      date: '2026-06-14',
      category: 'food',
      subcategory: 'beef',
      value: 1,
      emissions: 60.0,
    };

    saveEntry(entry1);
    saveEntry(entry2);
    expect(getAllEntries()).toHaveLength(2);

    deleteEntry('test-1');
    expect(getAllEntries()).toHaveLength(1);
    expect(getAllEntries()[0].id).toBe('test-2');
  });

  test('should filter entries by date', () => {
    const entry1: ActivityEntry = {
      id: 'test-1',
      date: '2026-06-14',
      category: 'transport',
      subcategory: 'car_petrol',
      value: 10,
      emissions: 1.92,
    };
    const entry2: ActivityEntry = {
      id: 'test-2',
      date: '2026-06-15',
      category: 'food',
      subcategory: 'beef',
      value: 1,
      emissions: 60.0,
    };

    saveEntry(entry1);
    saveEntry(entry2);

    const filtered = getEntriesForDate('2026-06-14');
    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('test-1');
  });

  test('should calculate category totals correctly', () => {
    const entries: ActivityEntry[] = [
      { id: '1', date: '2026-06-14', category: 'transport', subcategory: 'car_petrol', value: 10, emissions: 1.92 },
      { id: '2', date: '2026-06-14', category: 'transport', subcategory: 'metro', value: 5, emissions: 0.205 },
      { id: '3', date: '2026-06-14', category: 'food', subcategory: 'beef', value: 1, emissions: 60.0 },
    ];

    const totals = getCategoryTotals(entries);
    expect(totals.transport).toBeCloseTo(2.125);
    expect(totals.food).toBe(60.0);
    expect(totals.energy).toBe(0);
  });

  test('should handle user profile settings', () => {
    const profile = getProfile();
    expect(profile.name).toBe('Eco Warrior');
    expect(profile.monthlyGoal).toBe(150);

    saveProfile({ name: 'Carbon Buster', monthlyGoal: 200 });
    const updated = getProfile();
    expect(updated.name).toBe('Carbon Buster');
    expect(updated.monthlyGoal).toBe(200);
  });

  test('should generate unique ids', () => {
    const id1 = generateId();
    const id2 = generateId();
    expect(id1).not.toBe(id2);
    expect(id1.length).toBeGreaterThan(5);
  });
});
