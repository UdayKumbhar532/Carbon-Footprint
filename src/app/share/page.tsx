'use client';

import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { getEntriesForMonth, getCategoryTotals, getProfile } from '@/lib/storage';
import { BENCHMARKS, CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/emissions';
import { Download, Share2, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';

export default function SharePage() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [categoryData, setCategoryData] = useState<Record<string, number>>({});
  const [userName, setUserName] = useState('Eco Warrior');
  const [month, setMonth] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const now = new Date();
    const entries = getEntriesForMonth(now.getFullYear(), now.getMonth() + 1);
    const cats = getCategoryTotals(entries);
    const total = Object.values(cats).reduce((a, b) => a + b, 0);
    const profile = getProfile();

    setMonthlyTotal(parseFloat(total.toFixed(1)));
    setCategoryData(cats);
    setUserName(profile.name);
    setMonth(format(now, 'MMMM yyyy'));
  }, []);

  // Memoize all derived card values — only recalculate when monthlyTotal changes
  const vsIndia = useMemo(() =>
    ((monthlyTotal - BENCHMARKS.india_monthly) / BENCHMARKS.india_monthly * 100).toFixed(0),
  [monthlyTotal]);

  const isGood = useMemo(() => monthlyTotal <= BENCHMARKS.india_monthly, [monthlyTotal]);

  const scoreGrade = useMemo(() =>
    monthlyTotal <= 100 ? 'A+' : monthlyTotal <= 150 ? 'A' : monthlyTotal <= 200 ? 'B' : monthlyTotal <= 300 ? 'C' : 'D',
  [monthlyTotal]);

  const gradeColor = useMemo(() =>
    scoreGrade.startsWith('A') ? '#10b981' : scoreGrade === 'B' ? '#6366f1' : scoreGrade === 'C' ? '#f59e0b' : '#ef4444',
  [scoreGrade]);

  // Memoize canvas operation — depends only on cardRef and month
  const handleDownload = useCallback(async () => {
    setDownloading(true);
    try {
      const html2canvas = (await import('html2canvas')).default;
      if (cardRef.current) {
        const canvas = await html2canvas(cardRef.current, {
          scale: 2,
          backgroundColor: '#080e1a',
          useCORS: true,
        });
        const link = document.createElement('a');
        link.download = `ecotrack-${month.toLowerCase().replace(' ', '-')}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
      }
    } catch (e) {
      console.error(e);
    }
    setDownloading(false);
  }, [month]);

  // Memoize share text — only recalculate when inputs change
  const shareText = useMemo(() =>
    `🌍 My carbon footprint for ${month}: ${monthlyTotal} kg CO₂e\n${isGood ? `✅ ${Math.abs(Number(vsIndia))}% below India average!` : `⚡ Working on reducing my ${vsIndia}% above average footprint`}\n\nTrack yours at EcoTrack! #CarbonFootprint #ClimateAction #EcoTrack`,
  [month, monthlyTotal, isGood, vsIndia]);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [shareText]);

  // Memoize sort — only recalculate when categoryData changes
  const topCategory = useMemo(() =>
    Object.entries(categoryData).sort((a, b) => b[1] - a[1])[0],
  [categoryData]);

  // Memoize filtered category entries for the breakdown bar
  const filteredCategoryEntries = useMemo(() =>
    Object.entries(categoryData).filter(([, v]) => v > 0),
  [categoryData]);

  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Share My Score</h1>
        <p className="page-subtitle">Show the world your carbon footprint and inspire others to track theirs</p>
      </div>

      <div className="grid-2">
        {/* Share Card Preview */}
        <div>
          <div className="chart-title" style={{ marginBottom: 12 }}>Your Share Card</div>

          {/* The actual card to screenshot */}
          <div
            ref={cardRef}
            id="share-card"
            style={{
              background: 'linear-gradient(135deg, #080e1a 0%, #0d1626 50%, #0a1520 100%)',
              border: '1px solid rgba(16,185,129,0.3)',
              borderRadius: 20,
              padding: 32,
              position: 'relative',
              overflow: 'hidden',
              minHeight: 320,
            }}
          >
            {/* Background decoration */}
            <div style={{
              position: 'absolute', top: -60, right: -60,
              width: 200, height: 200, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(16,185,129,0.15) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />
            <div style={{
              position: 'absolute', bottom: -40, left: -40,
              width: 150, height: 150, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
              pointerEvents: 'none',
            }} />

            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 18 }}>🌍</span>
                  <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 700, color: '#34d399' }}>EcoTrack</span>
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{month} Report</div>
              </div>
              <div style={{
                width: 52, height: 52, borderRadius: '50%',
                background: `linear-gradient(135deg, ${gradeColor}33, ${gradeColor}11)`,
                border: `2px solid ${gradeColor}66`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 800,
                color: gradeColor,
              }}>
                {scoreGrade}
              </div>
            </div>

            {/* Main score */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                Monthly Carbon Footprint
              </div>
              <div style={{
                fontFamily: 'var(--font-display)', fontSize: 56, fontWeight: 800, lineHeight: 1,
                background: `linear-gradient(135deg, ${gradeColor}, ${gradeColor}aa)`,
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                {monthlyTotal}
              </div>
              <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 4 }}>kg CO₂e</div>
            </div>

            {/* Comparisons */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
              {[
                { label: 'vs India Avg', value: `${isGood ? '-' : '+'}${Math.abs(Number(vsIndia))}%`, good: isGood },
                { label: '1.5°C Target', value: `${BENCHMARKS.target_monthly} kg`, good: monthlyTotal <= BENCHMARKS.target_monthly },
              ].map((item) => (
                <div key={item.label} style={{
                  background: item.good ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)',
                  border: `1px solid ${item.good ? 'rgba(16,185,129,0.25)' : 'rgba(245,158,11,0.25)'}`,
                  borderRadius: 10, padding: '10px 14px', textAlign: 'center',
                }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: item.good ? '#34d399' : '#fbbf24', fontFamily: 'var(--font-display)' }}>{item.value}</div>
                  <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>{item.label}</div>
                </div>
              ))}
            </div>

            {/* Category bar */}
            {Object.keys(categoryData).length > 0 && (
              <div>
                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Breakdown</div>
                <div style={{ display: 'flex', height: 6, borderRadius: 99, overflow: 'hidden', gap: 1 }}>
                  {filteredCategoryEntries.map(([key, val]) => (
                    <div key={key} style={{
                      flex: val, background: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS],
                      borderRadius: 99,
                    }} title={`${CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS]}: ${val.toFixed(1)} kg`} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                  {filteredCategoryEntries.map(([key, val]) => (
                      <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                        <div style={{ width: 6, height: 6, borderRadius: '50%', background: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS] }} />
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)' }}>
                          {CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS]} {val.toFixed(0)}kg
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
                📍 India · {userName}
              </div>
              <div style={{ fontSize: 11, color: 'rgba(16,185,129,0.6)' }}>ecotrack.app</div>
            </div>
          </div>

          {/* Download button */}
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button
              className="btn btn-primary"
              onClick={handleDownload}
              disabled={downloading}
              id="download-share-card"
              aria-label="Download share card as image"
              style={{ flex: 1 }}
            >
              {downloading ? <span className="spinner" /> : <Download size={16} />}
              {downloading ? 'Generating...' : 'Download Image'}
            </button>
          </div>
        </div>

        {/* Share options */}
        <div>
          <div className="card" style={{ marginBottom: 16 }}>
            <div className="chart-title" style={{ marginBottom: 16 }}>Share on Social Media</div>

            <div style={{
              background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)',
              padding: 16, marginBottom: 16, fontSize: 13, color: 'var(--text-secondary)',
              lineHeight: 1.7, whiteSpace: 'pre-line', border: '1px solid var(--border)',
            }}>
              {shareText}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <button
                className="btn btn-secondary"
                onClick={handleCopy}
                id="copy-share-text"
                aria-label="Copy share text to clipboard"
              >
                {copied ? '✓ Copied!' : <><Share2 size={15} /> Copy Text</>}
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-ghost"
                id="share-twitter"
                aria-label="Share on Twitter"
              >
                <ExternalLink size={15} /> Share on X (Twitter)
              </a>
            </div>
          </div>

          {/* Score breakdown */}
          <div className="card">
            <div className="chart-title" style={{ marginBottom: 14 }}>Your Score Breakdown</div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>Score Grade</span>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800, color: gradeColor,
                  background: `${gradeColor}22`, padding: '2px 12px', borderRadius: 8,
                  border: `1px solid ${gradeColor}44`,
                }}>{scoreGrade}</span>
              </div>
              <hr className="divider" />

              {[
                { label: 'Your footprint', value: `${monthlyTotal} kg`, color: 'var(--text-primary)' },
                { label: 'India average', value: `${BENCHMARKS.india_monthly} kg`, color: 'var(--blue-light)' },
                { label: 'Global average', value: `${BENCHMARKS.global_monthly} kg`, color: 'var(--red)' },
                { label: '1.5°C target', value: `${BENCHMARKS.target_monthly} kg`, color: 'var(--green-light)' },
              ].map((row) => (
                <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span style={{ color: 'var(--text-muted)' }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: row.color }}>{row.value}/month</span>
                </div>
              ))}

              {topCategory && (
                <>
                  <hr className="divider" />
                  <div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Biggest emission source</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: CATEGORY_COLORS[topCategory[0] as keyof typeof CATEGORY_COLORS] }}>
                      {CATEGORY_LABELS[topCategory[0] as keyof typeof CATEGORY_LABELS]} — {topCategory[1].toFixed(1)} kg CO₂e
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
