import React, { useState } from 'react';
import { AppTab } from '../types';

interface Action { label: string; desc: string; end: string; d: string; run: () => void; }

export default function Search({
  onClose, onNavigate, onNewRecording, onSendChat,
}: {
  onClose: () => void;
  onNavigate: (tab: AppTab) => void;
  onNewRecording: () => void;
  onSendChat: (text: string) => void;
}) {
  const [q, setQ] = useState('');

  const defs: Action[] = [
    { label: 'הוסף משימה', desc: 'הקלטה קולית', end: 'פעולה', d: 'M12 5v14M5 12h14', run: () => { onClose(); onNewRecording(); } },
    { label: 'דבר עם ג׳רוויס', desc: 'עוזר קולי', end: 'פעיל', d: 'M4 10v4M8 7v10M12 4v16M16 7v10M20 10v4', run: () => { onClose(); onNavigate('chat'); } },
    { label: 'סיכום יום', desc: 'משימות והרגלים', end: 'AI', d: 'M4 19V10M10 19V4M16 19v-7M4 19h16', run: () => { onClose(); onNavigate('chat'); setTimeout(() => onSendChat('סכם את השבוע'), 200); } },
    { label: 'פתח יומן', desc: 'תצוגת שבוע', end: 'ניווט', d: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', run: () => { onClose(); onNavigate('calendar'); } },
    { label: 'הרגלים', desc: 'מצב הרגלים', end: 'ניווט', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2', run: () => { onClose(); onNavigate('habits'); } },
    { label: 'יעדים', desc: 'תחומי חיים', end: 'ניווט', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', run: () => { onClose(); onNavigate('goals'); } },
  ];

  const filtered = defs.filter(a => !q.trim() || (a.label + ' ' + a.desc).includes(q.trim()));

  return (
    <>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)', zIndex: 50, animation: 'vtFadeIn .2s' }} />
      <div style={{ position: 'absolute', top: 64, right: 16, left: 16, zIndex: 60, animation: 'vtFadeUp .25s cubic-bezier(.2,.8,.2,1)' }}>
        <div style={{ position: 'relative' }}>
          <input autoFocus value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
            placeholder="מה תרצה לעשות?" style={{ width: '100%', boxSizing: 'border-box', height: 50, borderRadius: 12,
              background: 'var(--bg2)', border: '1px solid var(--line2)', color: 'var(--tx)', fontFamily: 'inherit',
              fontSize: 15, padding: '0 44px 0 16px', outline: 'none' }} />
          <span style={{ position: 'absolute', top: '50%', right: 16, transform: 'translateY(-50%)', color: 'var(--tx3)', display: 'flex' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></svg>
          </span>
        </div>
        <div style={{ marginTop: 8, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 6, overflow: 'hidden' }}>
          {filtered.map((a, i) => (
            <div key={a.label} onClick={a.run} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: 12, borderRadius: 10,
              cursor: 'pointer', animation: `vtFadeUp .3s ${i * 0.05}s cubic-bezier(.2,.8,.2,1) backwards` }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg3)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}>
              <span style={{ color: 'var(--accB)', display: 'flex', flex: 'none' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={a.d} /></svg>
              </span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{a.label}</span>
              <span style={{ color: 'var(--tx3)', fontSize: 12, flex: 1 }}>{a.desc}</span>
              <span style={{ color: 'var(--tx3)', fontSize: 11.5 }}>{a.end}</span>
            </div>
          ))}
          {filtered.length === 0 && <div style={{ padding: 18, textAlign: 'center', color: 'var(--tx3)', fontSize: 13.5 }}>לא נמצאו פעולות</div>}
          <div style={{ borderTop: '1px solid var(--line)', marginTop: 4, padding: '10px 12px', display: 'flex', justifyContent: 'space-between', color: 'var(--tx3)', fontSize: 11.5 }}>
            <span>הקלד לסינון פעולות</span><span>ESC לסגירה</span>
          </div>
        </div>
      </div>
    </>
  );
}
