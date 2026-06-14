'use client';

import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import { Wind, Zap, Target, TrendingDown, Leaf, AlertTriangle } from 'lucide-react';
import { getWeeklyData, getEntriesForMonth, getCategoryTotals, getProfile } from '@/lib/storage';
import { BENCHMARKS, CATEGORY_COLORS, CATEGORY_LABELS } from '@/lib/emissions';
import { format } from 'date-fns';
import Link from 'next/link';

// Static constant: extracted outside component to avoid recreation on every render
const QUICK_WINS = [
  { icon: '🚇', tip: 'Take the metro today instead of driving — saves ~2.5 kg CO₂', impact: 'High' as const },
  { icon: '🌱', tip: 'Choose a vegetarian lunch today — saves ~1.5 kg CO₂', impact: 'Medium' as const },
  { icon: '💡', tip: 'Set your AC to 24°C — saves ~0.3 kg CO₂ per day', impact: 'Low' as const },
] as const;

function ScoreRing({ value, max, color }: { value: number; max: number; color: string }) {
  const size = 140;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);

  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--bg-secondary)" strokeWidth={strokeWidth} />
      <circle
        cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 1s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      />
    </svg>
  );
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: { name: string; value: number; color: string }[]; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px' }}>
        <p style={{ color: 'var(--text-secondary)', fontSize: 12, marginBottom: 8 }}>{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color, fontSize: 13, fontWeight: 600 }}>
            {CATEGORY_LABELS[p.name as keyof typeof CATEGORY_LABELS] || p.name}: {p.value.toFixed(2)} kg CO₂e
          </p>
        ))}
        <p style={{ color: 'var(--text-primary)', fontSize: 13, marginTop: 6, fontWeight: 700, borderTop: '1px solid var(--border)', paddingTop: 6 }}>
          Total: {payload.reduce((s, p) => s + p.value, 0).toFixed(2)} kg CO₂e
        </p>
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const [weeklyData, setWeeklyData] = useState<ReturnType<typeof getWeeklyData>>([]);
  const [monthlyTotal, setMonthlyTotal] = useState(0);
  const [monthlyGoal, setMonthlyGoal] = useState(150);
  const [categoryData, setCategoryData] = useState<{ name: string; value: number; color: string }[]>([]);
  const [userName, setUserName] = useState('Eco Warrior');
  const [todayTotal, setTodayTotal] = useState(0);
  const [streakDays, setStreakDays] = useState(0);

  const loadData = useCallback(() => {
    const now = new Date();
    const weekly = getWeeklyData();
    const monthEntries = getEntriesForMonth(now.getFullYear(), now.getMonth() + 1);
    const catTotals = getCategoryTotals(monthEntries);
    const profile = getProfile();

    const total = Object.values(catTotals).reduce((a, b) => a + b, 0);
    const todayStr = format(now, 'yyyy-MM-dd');
    const todayVal = weekly.find((d) => d.date === todayStr)?.total || 0;

    setWeeklyData(weekly);
    setMonthlyTotal(parseFloat(total.toFixed(1)));
    setMonthlyGoal(profile.monthlyGoal);
    setUserName(profile.name);
    setStreakDays(profile.streakDays);
    setTodayTotal(parseFloat(todayVal.toFixed(2)));

    const pieData = Object.entries(catTotals)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: CATEGORY_LABELS[key as keyof typeof CATEGORY_LABELS],
        value: parseFloat(value.toFixed(2)),
        color: CATEGORY_COLORS[key as keyof typeof CATEGORY_COLORS],
      }));
    setCategoryData(pieData);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Memoize derived values — only recalculate when monthlyTotal or monthlyGoal changes
  const goalPct = useMemo(() => Math.round((monthlyTotal / monthlyGoal) * 100), [monthlyTotal, monthlyGoal]);
  const vsIndia = useMemo(() => ((monthlyTotal - BENCHMARKS.india_monthly) / BENCHMARKS.india_monthly * 100).toFixed(1), [monthlyTotal]);
  const vsTarget = useMemo(() => ((monthlyTotal - BENCHMARKS.target_monthly) / BENCHMARKS.target_monthly * 100).toFixed(1), [monthlyTotal]);
  const isUnderGoal = useMemo(() => monthlyTotal <= monthlyGoal, [monthlyTotal, monthlyGoal]);
  const isUnderIndia = useMemo(() => monthlyTotal < BENCHMARKS.india_monthly, [monthlyTotal]);

  // Memoize benchmarks comparison rows — avoids new array on every render
  const benchmarkRows = useMemo(() => [
    { label: 'Your Monthly Footprint', value: monthlyTotal, max: BENCHMARKS.global_monthly, color: isUnderGoal ? 'var(--green)' : 'var(--amber)' },
    { label: '🇮🇳 India Average', value: BENCHMARKS.india_monthly, max: BENCHMARKS.global_monthly, color: 'var(--blue)' },
    { label: '🌍 Global Average', value: BENCHMARKS.global_monthly, max: BENCHMARKS.global_monthly, color: 'var(--red)' },
    { label: '🎯 1.5°C Pathway Target', value: BENCHMARKS.target_monthly, max: BENCHMARKS.global_monthly, color: 'var(--green-light)' },
  ], [monthlyTotal, isUnderGoal]);

  const now = new Date();
  const monthName = format(now, 'MMMM yyyy');

  return (
    <div className="animate-in">
      {/* Header */}
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h1 className="page-title">
            Welcome back, <span className="text-gradient-green">{userName}</span> 👋
          </h1>
          <p className="page-subtitle">Here's your carbon footprint summary for {monthName}</p>
        </div>
        <Link href="/logger" className="btn btn-primary">
          <span>+</span> Log Activity
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="stat-grid">
        {/* Today */}
        <div className="stat-card" style={{ '--accent-color': 'var(--green)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'var(--green-glow)' }}>
            <Leaf size={20} color="var(--green-light)" />
          </div>
          <div className="stat-label">Today</div>
          <div className="stat-value">
            {todayTotal.toFixed(1)}<span className="stat-unit">kg CO₂e</span>
          </div>
          <div className={`stat-delta ${todayTotal <= BENCHMARKS.india_daily ? 'positive' : 'negative'}`}>
            {todayTotal <= BENCHMARKS.india_daily ? '✓ Under daily avg' : `↑ ${(todayTotal - BENCHMARKS.india_daily).toFixed(1)} kg above avg`}
          </div>
        </div>

        {/* Monthly */}
        <div className="stat-card" style={{ '--accent-color': isUnderGoal ? 'var(--green)' : 'var(--amber)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: isUnderGoal ? 'var(--green-glow)' : 'var(--amber-glow)' }}>
            <Target size={20} color={isUnderGoal ? 'var(--green-light)' : 'var(--amber)'} />
          </div>
          <div className="stat-label">This Month</div>
          <div className="stat-value">
            {monthlyTotal}<span className="stat-unit">/ {monthlyGoal} kg</span>
          </div>
          <div style={{ marginTop: 8 }}>
            <div className="progress-bar">
              <div
                className="progress-fill"
                style={{
                  width: `${Math.min(goalPct, 100)}%`,
                  background: isUnderGoal
                    ? 'linear-gradient(90deg, var(--green-dark), var(--green-light))'
                    : 'linear-gradient(90deg, var(--amber), #fbbf24)',
                }}
              />
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{goalPct}% of monthly goal</div>
          </div>
        </div>

        {/* vs India Avg */}
        <div className="stat-card" style={{ '--accent-color': isUnderIndia ? 'var(--green)' : 'var(--red)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: isUnderIndia ? 'var(--green-glow)' : 'var(--red-glow)' }}>
            {isUnderIndia
              ? <TrendingDown size={20} color="var(--green-light)" />
              : <AlertTriangle size={20} color="var(--red)" />
            }
          </div>
          <div className="stat-label">vs India Average</div>
          <div className="stat-value" style={{ color: isUnderIndia ? 'var(--green-light)' : 'var(--red)' }}>
            {isUnderIndia ? '' : '+'}{vsIndia}%
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            India avg: {BENCHMARKS.india_monthly} kg/month
          </div>
        </div>

        {/* vs 1.5°C Target */}
        <div className="stat-card" style={{ '--accent-color': 'var(--blue)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'var(--blue-glow)' }}>
            <Wind size={20} color="var(--blue-light)" />
          </div>
          <div className="stat-label">vs 1.5°C Target</div>
          <div className="stat-value">
            {parseFloat(vsTarget) <= 0
              ? <span style={{ color: 'var(--green-light)' }}>{vsTarget}%</span>
              : <span style={{ color: 'var(--amber)' }}>+{vsTarget}%</span>
            }
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
            Target: {BENCHMARKS.target_monthly} kg/month
          </div>
        </div>

        {/* Streak */}
        <div className="stat-card" style={{ '--accent-color': 'var(--amber)' } as React.CSSProperties}>
          <div className="stat-icon" style={{ background: 'var(--amber-glow)' }}>
            <Zap size={20} color="var(--amber)" />
          </div>
          <div className="stat-label">Current Streak</div>
          <div className="stat-value">
            {streakDays}<span className="stat-unit">days</span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Keep it up! 🔥</div>
        </div>
      </div>

      {/* Charts row */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        {/* Weekly area chart */}
        <div className="chart-container" style={{ gridColumn: categoryData.length === 0 ? '1 / -1' : undefined }}>
          <div className="chart-title">Weekly Emissions</div>
          <div className="chart-subtitle">Daily CO₂e breakdown by category (last 7 days)</div>
          {weeklyData.every((d) => d.total === 0) ? (
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <div className="empty-state-title">No data yet</div>
              <div className="empty-state-desc">Start logging activities to see your weekly trends</div>
              <Link href="/logger" className="btn btn-primary btn-sm" style={{ marginTop: 8 }}>Log First Activity</Link>
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <AreaChart data={weeklyData} margin={{ top: 4, right: 4, bottom: 0, left: -10 }}>
                <defs>
                  {Object.entries(CATEGORY_COLORS).map(([key, color]) => (
                    <linearGradient key={key} id={`grad-${key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                  ))}
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
                <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                {Object.entries(CATEGORY_COLORS).map(([key, color]) => (
                  <Area key={key} type="monotone" dataKey={key} stackId="1"
                    stroke={color} fill={`url(#grad-${key})`} strokeWidth={2} />
                ))}
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Pie chart */}
        {categoryData.length > 0 && (
          <div className="chart-container">
            <div className="chart-title">Monthly Breakdown</div>
            <div className="chart-subtitle">Emissions by category</div>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={categoryData} cx="50%" cy="45%"
                  innerRadius={55} outerRadius={85}
                  paddingAngle={3} dataKey="value"
                >
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} stroke="none" />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: any) => [`${Number(value).toFixed(2)} kg CO₂e`, '']}
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10 }}
                  labelStyle={{ color: 'var(--text-primary)' }}
                  itemStyle={{ color: 'var(--text-secondary)' }}
                />
                <Legend
                  formatter={(value) => <span style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

        {/* Benchmarks — uses memoized benchmarkRows array */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="chart-title" style={{ marginBottom: 16 }}>📍 How Do You Compare?</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {benchmarkRows.map((item) => (
            <div key={item.label}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{item.value} kg</span>
              </div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${(item.value / item.max) * 100}%`, background: item.color }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Tips */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div className="chart-title">💡 Quick Wins for Today</div>
          <Link href="/tips" className="btn btn-ghost btn-sm">See All Tips →</Link>
        </div>
        {/* Quick Wins — uses static QUICK_WINS constant */}
        <div style={{ display: 'grid', gap: 10 }}>
          {QUICK_WINS.map((t, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: 22 }}>{t.icon}</span>
              <span style={{ flex: 1, fontSize: 13, color: 'var(--text-secondary)' }}>{t.tip}</span>
              <span className={`badge badge-${t.impact === 'High' ? 'green' : t.impact === 'Medium' ? 'amber' : 'blue'}`}>{t.impact}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
