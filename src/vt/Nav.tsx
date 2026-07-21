import React from 'react';
import { AppTab } from '../types';
import { NavProfile, NavHabits, NavHome, NavCal, NavGoals, NavAI } from './icons';

const ITEMS: { tab: AppTab; label: string; icon: React.ReactNode }[] = [
  { tab: 'profile', label: 'פרופיל', icon: <NavProfile size={21} /> },
  { tab: 'habits', label: 'הרגלים', icon: <NavHabits size={21} /> },
  { tab: 'home', label: 'בית', icon: <NavHome size={21} /> },
  { tab: 'calendar', label: 'יומן', icon: <NavCal size={21} /> },
  { tab: 'goals', label: 'יעדים', icon: <NavGoals size={21} /> },
  { tab: 'chat', label: 'AI', icon: <NavAI size={21} /> },
];

export default function Nav({ active, onNav }: { active: AppTab; onNav: (t: AppTab) => void }) {
  return (
    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', padding: '10px 6px',
      paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 22px)', background: 'var(--nav)',
      backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)', borderTop: '1px solid var(--line)', zIndex: 30 }}>
      {ITEMS.map(it => {
        const on = active === it.tab;
        return (
          <button key={it.tab} onClick={() => onNav(it.tab)} style={{ flex: 1, display: 'flex', flexDirection: 'column',
            alignItems: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', padding: '4px 0', fontFamily: 'inherit' }}>
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 52, height: 29, borderRadius: 999,
              transition: 'all .3s', background: on ? 'var(--soft)' : 'transparent', color: on ? 'var(--accB)' : 'var(--tx3)' }}>{it.icon}</span>
            <span style={{ fontSize: 10.5, fontWeight: 600, transition: 'color .3s', color: on ? 'var(--accB)' : 'var(--tx3)' }}>{it.label}</span>
          </button>
        );
      })}
    </div>
  );
}
