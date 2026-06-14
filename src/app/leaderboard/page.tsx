'use client';

import { CATEGORY_COLORS } from '@/lib/emissions';

const LEADERBOARD = [
  { rank: 1, name: 'Priya S.', location: 'Bangalore', monthly: 82, reduction: 48, badge: '🏆 Champion' },
  { rank: 2, name: 'Arjun M.', location: 'Mumbai', monthly: 97, reduction: 39, badge: '🌟 Star' },
  { rank: 3, name: 'Deepika R.', location: 'Chennai', monthly: 108, reduction: 32, badge: '💚 Hero' },
  { rank: 4, name: 'Vikram T.', location: 'Delhi', monthly: 121, reduction: 23, badge: '🌿 Green' },
  { rank: 5, name: 'Sneha P.', location: 'Pune', monthly: 134, reduction: 15, badge: '⚡ Rising' },
  { rank: 6, name: 'Rahul K.', location: 'Hyderabad', monthly: 142, reduction: 10, badge: '🌱 Sprout' },
  { rank: 7, name: 'Anjali N.', location: 'Kolkata', monthly: 156, reduction: 5, badge: '' },
  { rank: 8, name: 'Suresh V.', location: 'Ahmedabad', monthly: 178, reduction: 0, badge: '' },
];

const TOP3_COLORS = ['#f59e0b', '#9ca3af', '#a16207'];
const TOP3_BG = ['rgba(245,158,11,0.12)', 'rgba(156,163,175,0.1)', 'rgba(161,98,7,0.1)'];

export default function LeaderboardPage() {
  return (
    <div className="animate-in">
      <div className="page-header">
        <h1 className="page-title">Leaderboard</h1>
        <p className="page-subtitle">See how you compare to others in your region — lowest monthly emissions win!</p>
      </div>

      {/* Podium */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'flex-end', gap: 16, marginBottom: 32, padding: '0 20px' }}>
        {[LEADERBOARD[1], LEADERBOARD[0], LEADERBOARD[2]].map((user, i) => {
          const heights = [120, 150, 100];
          const ranks = [2, 1, 3];
          return (
            <div key={user.rank} style={{ flex: 1, maxWidth: 160, textAlign: 'center' }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{user.badge.split(' ')[0] || '👤'}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{user.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>{user.monthly} kg</div>
              <div style={{
                height: heights[i], background: TOP3_BG[ranks[i] - 1],
                border: `2px solid ${TOP3_COLORS[ranks[i] - 1]}44`,
                borderRadius: '12px 12px 0 0', display: 'flex', alignItems: 'flex-start',
                justifyContent: 'center', paddingTop: 12,
              }}>
                <span style={{
                  fontFamily: 'var(--font-display)', fontSize: 24, fontWeight: 800,
                  color: TOP3_COLORS[ranks[i] - 1],
                }}>{ranks[i] === 1 ? '🥇' : ranks[i] === 2 ? '🥈' : '🥉'}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Full list */}
      <div className="card">
        <div className="chart-title" style={{ marginBottom: 16 }}>All Participants</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {LEADERBOARD.map((user) => (
            <div
              key={user.rank}
              id={`leaderboard-rank-${user.rank}`}
              style={{
                display: 'flex', alignItems: 'center', gap: 14,
                padding: '14px 16px', background: 'var(--bg-secondary)',
                borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
                transition: 'all 0.2s',
              }}
            >
              {/* Rank */}
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-display)', fontSize: 14, fontWeight: 700,
                background: user.rank <= 3 ? TOP3_BG[user.rank - 1] : 'var(--bg-card)',
                color: user.rank <= 3 ? TOP3_COLORS[user.rank - 1] : 'var(--text-muted)',
                border: user.rank <= 3 ? `1px solid ${TOP3_COLORS[user.rank - 1]}44` : '1px solid var(--border)',
              }}>
                {user.rank}
              </div>

              {/* Avatar placeholder */}
              <div style={{
                width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                background: `linear-gradient(135deg, hsl(${user.rank * 50}, 60%, 40%), hsl(${user.rank * 50 + 40}, 60%, 30%))`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 14, fontWeight: 700, color: '#fff',
              }}>
                {user.name[0]}
              </div>

              {/* Info */}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{user.name}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>📍 {user.location}</div>
              </div>

              {/* Monthly score */}
              <div style={{ textAlign: 'right' }}>
                <div style={{
                  fontSize: 18, fontWeight: 700, fontFamily: 'var(--font-display)',
                  color: user.monthly < 120 ? 'var(--green-light)' : user.monthly < 160 ? 'var(--amber)' : 'var(--red)',
                }}>
                  {user.monthly}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>kg/month</div>
              </div>

              {/* Reduction badge */}
              {user.reduction > 0 && (
                <div className="badge badge-green" style={{ flexShrink: 0 }}>
                  -{user.reduction}%
                </div>
              )}

              {/* Achievement badge */}
              {user.badge && (
                <div style={{ fontSize: 12, color: 'var(--amber)', flexShrink: 0 }}>
                  {user.badge}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* How to improve */}
      <div className="card" style={{ marginTop: 20, background: 'linear-gradient(135deg, rgba(16,185,129,0.06), rgba(99,102,241,0.06))', border: '1px solid rgba(16,185,129,0.15)' }}>
        <div className="chart-title" style={{ marginBottom: 12 }}>🎯 How to Climb the Leaderboard</div>
        <div style={{ display: 'grid', gap: 10 }}>
          {[
            { icon: '🚇', text: 'Switch daily commute to public transport (saves ~40-60 kg/month)' },
            { icon: '🥦', text: 'Eat vegetarian 4+ days/week (saves ~20-30 kg/month)' },
            { icon: '💡', text: 'Optimize home energy use (saves ~15-25 kg/month)' },
            { icon: '📦', text: 'Reduce online shopping by 50% (saves ~10-15 kg/month)' },
          ].map((tip, i) => (
            <div key={i} style={{ display: 'flex', gap: 10, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span style={{ fontSize: 18 }}>{tip.icon}</span>
              {tip.text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
