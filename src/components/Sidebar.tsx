'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PlusCircle,
  Lightbulb,
  Share2,
  Trophy,
  Settings,
  Leaf,
  Flame,
} from 'lucide-react';
import { getProfile } from '@/lib/storage';
import { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/logger', label: 'Log Activity', icon: PlusCircle },
  { href: '/tips', label: 'Tips & Guide', icon: Lightbulb },
  { href: '/share', label: 'Share My Score', icon: Share2 },
  { href: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [streak, setStreak] = useState(0);
  const [name, setName] = useState('Eco Warrior');

  useEffect(() => {
    const profile = getProfile();
    setStreak(profile.streakDays);
    setName(profile.name);
  }, []);

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="sidebar" aria-label="Main navigation">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌍</div>
          <span className="sidebar-logo-text">EcoTrack</span>
        </div>

        <div className="sidebar-section-label">Navigation</div>
        <ul className="sidebar-nav" style={{ listStyle: 'none' }}>
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                className={`sidebar-link ${pathname === href ? 'active' : ''}`}
                aria-current={pathname === href ? 'page' : undefined}
              >
                <Icon size={18} aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="sidebar-footer">
          <div className="streak-badge" aria-label={`${streak} day streak`}>
            <Flame size={16} />
            <span>{streak} day streak</span>
          </div>
          <div style={{ marginTop: 12, padding: '8px 12px', fontSize: 13, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
            <Leaf size={14} style={{ color: 'var(--green)' }} />
            <span>{name}</span>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {NAV_ITEMS.slice(0, 5).map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={`mobile-nav-item ${pathname === href ? 'active' : ''}`}
            aria-current={pathname === href ? 'page' : undefined}
          >
            <Icon size={20} aria-hidden="true" />
            <span>{label.split(' ')[0]}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
