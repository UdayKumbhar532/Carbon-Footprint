'use client';

import { useState, useCallback } from 'react';
import { REDUCTION_TIPS, CATEGORY_LABELS, CATEGORY_COLORS } from '@/lib/emissions';
import { Category } from '@/lib/types';
import { ChevronDown, ChevronUp, Sparkles } from 'lucide-react';

const CATEGORY_EMOJIS: Record<Category, string> = {
  transport: '🚗',
  food: '🍽️',
  energy: '⚡',
  shopping: '🛍️',
  waste: '♻️',
};

const IMPACT_SAVINGS: Record<Category, string[]> = {
  transport: ['Save up to 2.5 kg CO₂/day', 'Save up to 1.8 kg CO₂/day', 'Save up to 3 kg CO₂/day', 'Save up to 1.5 kg CO₂/day', 'Save up to 0.8 kg CO₂/day'],
  food: ['Save 1.5 kg CO₂/meal', 'Save 0.7 kg CO₂/day', 'Save 0.4 kg CO₂/day', 'Save 0.9 kg CO₂/day', 'Save 0.5 kg CO₂/day'],
  energy: ['Save 0.7 kg CO₂/day', 'Save 0.3 kg CO₂/day', 'Save 0.2 kg CO₂/day', 'Save 5+ kg CO₂/day', 'Save 0.5 kg CO₂/day'],
  shopping: ['Save 6.4 kg CO₂/item', 'Save 50+ kg CO₂', 'Save 4 kg CO₂/item', 'Save 3 kg CO₂/item', 'Save 2 kg CO₂/item'],
  waste: ['Diverts 50% household waste', 'Saves 0.59 kg CO₂/kg', 'Saves 0.3 kg CO₂/trip', 'Reduces demand', 'Saves transport emissions'],
};

const DIFFICULTY: Record<Category, ('Easy' | 'Medium' | 'Hard')[]> = {
  transport: ['Medium', 'Easy', 'Hard', 'Easy', 'Easy'],
  food: ['Easy', 'Easy', 'Easy', 'Easy', 'Easy'],
  energy: ['Easy', 'Easy', 'Easy', 'Hard', 'Medium'],
  shopping: ['Easy', 'Medium', 'Easy', 'Easy', 'Easy'],
  waste: ['Medium', 'Easy', 'Easy', 'Easy', 'Easy'],
};

// Static constant: category keys are derived once at module load, not on every render
const categories = Object.keys(REDUCTION_TIPS) as Category[];

export default function TipsPage() {
  const [activeCategory, setActiveCategory] = useState<Category | 'all'>('all');
  const [expanded, setExpanded] = useState<string | null>(null);
  const [aiQuery, setAiQuery] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  // useCallback prevents a new function instance being created on every render
  const handleAskAI = useCallback(async () => {
    if (!aiQuery.trim()) return;
    setAiLoading(true);
    setAiResponse('');
    try {
      const res = await fetch('/api/tips', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: aiQuery }),
      });
      const data = await res.json();
      setAiResponse(data.answer || 'No response received. Please try again.');
    } catch {
      setAiResponse('Could not connect to AI. Please check your API key setup.');
    }
    setAiLoading(false);
  }, [aiQuery]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Tips & Guide</h1>
        <p className="page-subtitle">Personalized tips to reduce your carbon footprint, ranked by impact</p>
      </div>

      {/* AI Chat */}
      <div className="card" style={{
        marginBottom: 24,
        background: 'linear-gradient(135deg, rgba(16,185,129,0.08), rgba(99,102,241,0.08))',
        border: '1px solid rgba(16,185,129,0.2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
          <div style={{
            width: 36, height: 36, background: 'linear-gradient(135deg, var(--green), var(--blue))',
            borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Sparkles size={18} color="#fff" />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 15 }}>EcoAI Assistant</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Powered by Gemini — Ask anything about your carbon footprint</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <input
            type="text"
            className="form-input"
            value={aiQuery}
            onChange={(e) => setAiQuery(e.target.value)}
            placeholder="e.g. How can I reduce my transport emissions? What's the most impactful change I can make?"
            onKeyDown={(e) => e.key === 'Enter' && handleAskAI()}
            aria-label="Ask the AI assistant"
            id="ai-query-input"
          />
          <button
            className="btn btn-primary"
            onClick={handleAskAI}
            disabled={aiLoading || !aiQuery.trim()}
            id="ai-ask-btn"
            aria-label="Submit question to AI"
          >
            {aiLoading ? <span className="spinner" /> : 'Ask'}
          </button>
        </div>

        {aiResponse && (
          <div style={{
            marginTop: 14, padding: '14px 16px',
            background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
          }}>
            <div style={{ fontSize: 12, color: 'var(--green-light)', fontWeight: 600, marginBottom: 6 }}>🤖 EcoAI says:</div>
            <div style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.7, whiteSpace: 'pre-wrap' }}>{aiResponse}</div>
          </div>
        )}
      </div>

      {/* Category Filter */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
        <button
          className={`btn btn-sm ${activeCategory === 'all' ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setActiveCategory('all')}
          aria-pressed={activeCategory === 'all'}
          id="filter-all"
        >
          🌍 All Tips
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            className={`btn btn-sm ${activeCategory === cat ? 'btn-secondary' : 'btn-ghost'}`}
            onClick={() => setActiveCategory(cat)}
            aria-pressed={activeCategory === cat}
            id={`filter-${cat}`}
            style={activeCategory === cat ? {
              borderColor: CATEGORY_COLORS[cat],
              color: CATEGORY_COLORS[cat],
            } : {}}
          >
            {CATEGORY_EMOJIS[cat]} {CATEGORY_LABELS[cat]}
          </button>
        ))}
      </div>

      {/* Tips */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {(activeCategory === 'all' ? categories : [activeCategory as Category]).map((cat) => (
          <div key={cat}>
            {activeCategory === 'all' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, marginTop: 8 }}>
                <span style={{ fontSize: 20 }}>{CATEGORY_EMOJIS[cat]}</span>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: CATEGORY_COLORS[cat] }}>
                  {CATEGORY_LABELS[cat]}
                </h2>
              </div>
            )}
            {REDUCTION_TIPS[cat].map((tip, i) => {
              const tipId = `${cat}-${i}`;
              const isExpanded = expanded === tipId;
              const diff = DIFFICULTY[cat][i];
              return (
                <div
                  key={tipId}
                  className="card"
                  style={{ padding: 0, cursor: 'pointer', marginBottom: 0 }}
                  onClick={() => setExpanded(isExpanded ? null : tipId)}
                  role="button"
                  aria-expanded={isExpanded}
                  aria-label={`Tip ${i + 1}: ${tip}`}
                  id={`tip-${tipId}`}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setExpanded(isExpanded ? null : tipId)}
                >
                  <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: CATEGORY_COLORS[cat] + '22',
                      border: `2px solid ${CATEGORY_COLORS[cat]}55`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 12, fontWeight: 700, color: CATEGORY_COLORS[cat], flexShrink: 0,
                    }}>
                      {i + 1}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500, lineHeight: 1.5 }}>{tip}</div>
                      {isExpanded && (
                        <div style={{ marginTop: 10, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                          <span className="badge badge-green">💚 {IMPACT_SAVINGS[cat][i]}</span>
                          <span className={`badge badge-${diff === 'Easy' ? 'blue' : diff === 'Medium' ? 'amber' : 'red'}`}>
                            {diff === 'Easy' ? '✓ Easy' : diff === 'Medium' ? '⚡ Medium' : '💪 Hard'}
                          </span>
                        </div>
                      )}
                    </div>
                    <div style={{ color: 'var(--text-muted)', flexShrink: 0 }}>
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
