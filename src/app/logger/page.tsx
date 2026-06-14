'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { EMISSION_FACTORS, calculateEmissions, CATEGORY_LABELS } from '@/lib/emissions';
import { saveEntry, deleteEntry, getEntriesForDate, updateStreak, generateId } from '@/lib/storage';
import { Category, ActivityEntry } from '@/lib/types';
import { format } from 'date-fns';
import { Trash2, Plus, Info } from 'lucide-react';

// Static constant extracted outside component to avoid recreation on every render
const CATEGORIES: { key: Category; emoji: string }[] = [
  { key: 'transport', emoji: '🚗' },
  { key: 'food', emoji: '🍽️' },
  { key: 'energy', emoji: '⚡' },
  { key: 'shopping', emoji: '🛍️' },
  { key: 'waste', emoji: '♻️' },
];

const EMISSION_FACTOR_REFERENCE = [
  { icon: '🚗', label: 'Car (Petrol)', factor: '0.192 kg/km' },
  { icon: '🚇', label: 'Metro', factor: '0.041 kg/km' },
  { icon: '🥩', label: 'Beef', factor: '60 kg/kg' },
  { icon: '⚡', label: 'Electricity (India)', factor: '0.716 kg/kWh' },
  { icon: '✈️', label: 'Domestic Flight', factor: '0.255 kg/km' },
] as const;

export default function LoggerPage() {
  const [category, setCategory] = useState<Category>('transport');
  const [subcategory, setSubcategory] = useState('');
  const [value, setValue] = useState('');
  const [note, setNote] = useState('');
  const [todayEntries, setTodayEntries] = useState<ActivityEntry[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Memoize today's date string — stable for entire session
  const today = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);

  // Memoize factors object — only recalculates when category changes
  const factors = useMemo(() => EMISSION_FACTORS[category], [category]);
  const subcategoryKeys = useMemo(() => Object.keys(factors), [factors]);

  useEffect(() => {
    setSubcategory(subcategoryKeys[0] || '');
  }, [subcategoryKeys]);

  useEffect(() => {
    setTodayEntries(getEntriesForDate(today));
  }, [today]);

  // Memoize derived values — only recalculate when their inputs change
  const selectedFactor = useMemo(() => (subcategory ? factors[subcategory] : null), [factors, subcategory]);
  const previewEmissions = useMemo(() =>
    selectedFactor && value
      ? calculateEmissions(category, subcategory, parseFloat(value) || 0)
      : null,
  [selectedFactor, value, category, subcategory]);

  // useCallback prevents handler recreation on every render
  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subcategory || !value || parseFloat(value) <= 0) return;
    setSaving(true);

    const numValue = parseFloat(value);
    const emissions = calculateEmissions(category, subcategory, numValue);
    const entry: ActivityEntry = {
      id: generateId(),
      date: today,
      category,
      subcategory,
      value: numValue,
      unit: selectedFactor!.unit,
      emissions,
      note: note || undefined,
    };

    saveEntry(entry);
    updateStreak();
    setTodayEntries(getEntriesForDate(today));
    setValue('');
    setNote('');
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [subcategory, value, category, selectedFactor, note, today]);

  const handleDelete = useCallback((id: string) => {
    deleteEntry(id);
    setTodayEntries(getEntriesForDate(today));
  }, [today]);

  // Memoize sum — only recalculates when entries array changes
  const todayTotal = useMemo(
    () => todayEntries.reduce((s, e) => s + e.emissions, 0),
    [todayEntries]
  );

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Log Activity</h1>
        <p className="page-subtitle">Record your daily activities to calculate their carbon footprint</p>
      </div>

      <div className="grid-2">
        {/* Form */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="chart-title" style={{ marginBottom: 16 }}>Add New Activity</div>
            <form onSubmit={handleSubmit} aria-label="Activity log form">
              {/* Category selector */}
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="category-select">Category</label>
                <div id="category-select" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }} role="group" aria-label="Select category">
                  {CATEGORIES.map(({ key, emoji }) => (
                    <button
                      key={key}
                      type="button"
                      id={`cat-${key}`}
                      aria-pressed={category === key}
                      onClick={() => setCategory(key)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        padding: '8px 14px', borderRadius: 'var(--radius-md)',
                        border: `1px solid ${category === key ? 'rgba(16,185,129,0.4)' : 'var(--border)'}`,
                        background: category === key ? 'rgba(16,185,129,0.1)' : 'var(--bg-secondary)',
                        color: category === key ? 'var(--green-light)' : 'var(--text-secondary)',
                        fontSize: 13, fontWeight: 500, cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {emoji} {CATEGORY_LABELS[key]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sub-category */}
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="subcategory-select">Activity Type</label>
                <select
                  id="subcategory-select"
                  className="form-select"
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  required
                >
                  {subcategoryKeys.map((key) => (
                    <option key={key} value={key}>
                      {factors[key].icon} {factors[key].label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Value */}
              <div className="form-group" style={{ marginBottom: 16 }}>
                <label className="form-label" htmlFor="value-input">
                  Amount ({selectedFactor?.unit})
                </label>
                <input
                  id="value-input"
                  type="number"
                  className="form-input"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder={`Enter ${selectedFactor?.unit || 'amount'}`}
                  min="0"
                  step="0.1"
                  required
                  aria-describedby="emissions-preview"
                />
              </div>

              {/* Info box */}
              {selectedFactor && (
                <div style={{
                  display: 'flex', gap: 8, padding: '10px 14px',
                  background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.2)',
                  borderRadius: 'var(--radius-md)', marginBottom: 16,
                }}>
                  <Info size={16} color="var(--blue-light)" style={{ flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--blue-light)', fontWeight: 600 }}>
                      {selectedFactor.label} — {selectedFactor.kgCO2ePerUnit} kg CO₂e per {selectedFactor.unit}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      {selectedFactor.description}
                    </div>
                  </div>
                </div>
              )}

              {/* Preview */}
              {previewEmissions !== null && (
                <div id="emissions-preview" style={{
                  padding: '12px 16px', background: previewEmissions < 2 ? 'rgba(16,185,129,0.08)' : 'rgba(245,158,11,0.08)',
                  border: `1px solid ${previewEmissions < 2 ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
                  borderRadius: 'var(--radius-md)', marginBottom: 16,
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Estimated emissions</span>
                  <span style={{ fontSize: 20, fontWeight: 700, color: previewEmissions < 2 ? 'var(--green-light)' : 'var(--amber)', fontFamily: 'var(--font-display)' }}>
                    {previewEmissions} kg CO₂e
                  </span>
                </div>
              )}

              {/* Note */}
              <div className="form-group" style={{ marginBottom: 20 }}>
                <label className="form-label" htmlFor="note-input">Note (optional)</label>
                <input
                  id="note-input"
                  type="text"
                  className="form-input"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. daily commute to office"
                  maxLength={120}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={saving || !value || parseFloat(value) <= 0}
                aria-label="Save activity"
              >
                {saving ? (
                  <><span className="spinner" style={{ width: 16, height: 16 }}></span> Saving...</>
                ) : saved ? (
                  '✓ Saved!'
                ) : (
                  <><Plus size={16} /> Save Activity</>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Today's log */}
        <div>
          <div className="card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div className="chart-title">Today's Log</div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Today</div>
                <div style={{ fontSize: 20, fontWeight: 700, color: todayTotal < 5 ? 'var(--green-light)' : 'var(--amber)', fontFamily: 'var(--font-display)' }}>
                  {todayTotal.toFixed(2)} kg CO₂e
                </div>
              </div>
            </div>

            {todayEntries.length === 0 ? (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <div className="empty-state-title">No activities logged</div>
                <div className="empty-state-desc">Use the form to add your first activity for today</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {todayEntries.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '12px 14px', background: 'var(--bg-secondary)',
                      borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
                    }}
                  >
                    <span style={{ fontSize: 20 }}>
                      {EMISSION_FACTORS[entry.category][entry.subcategory]?.icon || '📌'}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                        {EMISSION_FACTORS[entry.category][entry.subcategory]?.label}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        {entry.value} {entry.unit} {entry.note && `· ${entry.note}`}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text-primary)' }}>
                        {entry.emissions.toFixed(2)}
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>kg CO₂e</div>
                    </div>
                    <button
                      onClick={() => handleDelete(entry.id)}
                      className="btn btn-danger btn-sm"
                      style={{ padding: '6px 8px' }}
                      aria-label={`Delete ${EMISSION_FACTORS[entry.category][entry.subcategory]?.label} entry`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Emission factor reference — uses static EMISSION_FACTOR_REFERENCE constant */}
          <div className="card" style={{ marginTop: 16 }}>
            <div className="chart-title" style={{ marginBottom: 12 }}>Emission Factor Reference</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {EMISSION_FACTOR_REFERENCE.map((r) => (
                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, padding: '6px 0', borderBottom: '1px solid var(--border)' }}>
                  <span style={{ color: 'var(--text-secondary)' }}>{r.icon} {r.label}</span>
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'monospace' }}>{r.factor} CO₂e</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
