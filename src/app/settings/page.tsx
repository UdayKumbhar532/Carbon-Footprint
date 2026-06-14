'use client';

import { useState, useEffect, useCallback } from 'react';
import { getProfile, saveProfile } from '@/lib/storage';
import { UserProfile } from '@/lib/types';
import { Save, User, Target, MapPin, Trash2 } from 'lucide-react';

// Static constant: extracted outside component to avoid recreation on every render
const PRESET_GOALS = [
  { label: '🎯 1.5°C Pathway (Most Ambitious)', value: 167 },
  { label: '🇮🇳 Match India Average', value: 158 },
  { label: '⚡ 20% Below India Average', value: 126 },
  { label: '🌱 Custom (Aggressive Reduction)', value: 100 },
] as const;

export default function SettingsPage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saved, setSaved] = useState(false);
  const [cleared, setCleared] = useState(false);

  useEffect(() => {
    setProfile(getProfile());
  }, []);

  // useCallback ensures stable handler references across renders
  const handleSave = useCallback(() => {
    if (!profile) return;
    saveProfile(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [profile]);

  const handleClearData = useCallback(() => {
    if (!confirm('Are you sure? This will delete ALL your logged activities and reset your profile.')) return;
    localStorage.clear();
    setProfile(getProfile());
    setCleared(true);
    setTimeout(() => setCleared(false), 3000);
  }, []);

  if (!profile) return null;

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Customize your profile and carbon budget goals</p>
      </div>

      <div style={{ maxWidth: 560 }}>
        {/* Profile */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <User size={18} color="var(--green-light)" />
            <div className="chart-title">Profile</div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-name">Your Name</label>
              <input
                id="settings-name"
                type="text"
                className="form-input"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                placeholder="Enter your name"
                maxLength={50}
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-location">
                <MapPin size={12} style={{ display: 'inline', marginRight: 4 }} />
                Location (for grid emission factors)
              </label>
              <select
                id="settings-location"
                className="form-select"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              >
                <option value="India">🇮🇳 India (0.716 kg CO₂/kWh)</option>
                <option value="UK">🇬🇧 UK (0.233 kg CO₂/kWh)</option>
                <option value="USA">🇺🇸 USA (0.386 kg CO₂/kWh)</option>
                <option value="Germany">🇩🇪 Germany (0.366 kg CO₂/kWh)</option>
                <option value="Global">🌍 Global Average (0.475 kg CO₂/kWh)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Carbon Goal */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <Target size={18} color="var(--green-light)" />
            <div className="chart-title">Monthly Carbon Budget</div>
          </div>

          <div className="form-group" style={{ marginBottom: 16 }}>
            <label className="form-label" htmlFor="settings-goal">
              Monthly Goal (kg CO₂e)
            </label>
            <input
              id="settings-goal"
              type="number"
              className="form-input"
              value={profile.monthlyGoal}
              onChange={(e) => setProfile({ ...profile, monthlyGoal: parseInt(e.target.value) || 150 })}
              min="50"
              max="1000"
              step="10"
            />
          </div>

          {/* Preset goals — use static PRESET_GOALS constant */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {PRESET_GOALS.map((preset) => (
              <button
                key={preset.value}
                className={`btn btn-ghost btn-sm ${profile.monthlyGoal === preset.value ? 'btn-secondary' : ''}`}
                style={{ justifyContent: 'flex-start', textAlign: 'left', fontSize: 13 }}
                onClick={() => setProfile({ ...profile, monthlyGoal: preset.value })}
                id={`goal-preset-${preset.value}`}
                aria-pressed={profile.monthlyGoal === preset.value}
              >
                {preset.label} — {preset.value} kg
              </button>
            ))}
          </div>
        </div>

        {/* Save */}
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSave}
          id="save-settings-btn"
          aria-label="Save settings"
          style={{ width: '100%', marginBottom: 16 }}
        >
          {saved ? '✓ Settings Saved!' : <><Save size={16} /> Save Settings</>}
        </button>

        {/* Danger zone */}
        <div className="card" style={{ border: '1px solid rgba(239,68,68,0.2)', background: 'rgba(239,68,68,0.04)' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--red)', marginBottom: 8 }}>⚠️ Danger Zone</div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 14 }}>
            This will permanently delete all your logged activities and reset your profile. This action cannot be undone.
          </div>
          <button
            className="btn btn-danger btn-sm"
            onClick={handleClearData}
            id="clear-data-btn"
            aria-label="Clear all data"
          >
            <Trash2 size={14} /> Clear All Data
          </button>
          {cleared && (
            <div style={{ marginTop: 10, fontSize: 12, color: 'var(--green-light)' }}>
              ✓ All data cleared successfully
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
