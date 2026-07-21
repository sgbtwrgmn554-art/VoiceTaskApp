import React, { useState } from 'react';
import { Habit, HabitLog, ReflectionEntry } from '../types';
import { DOW_FULL_HE, MONTHS_HE, ACCENT, ymd } from './theme';
import { FlameIcon, FlameMini, ReflectIcon, PlusIcon } from './icons';
import { Overlay, Field } from './ui';

export default function Habits({
  habits, logs, todayReflection, isDoneToday, streak, onToggle, onAddHabit, onAddReflection,
}: {
  habits: Habit[];
  logs: HabitLog[];
  todayReflection: ReflectionEntry | null;
  isDoneToday: (id: string) => boolean;
  streak: (id: string) => number;
  onToggle: (id: string) => void;
  onAddHabit: (data: Omit<Habit, 'id' | 'createdAt'>) => void;
  onAddReflection: (data: Omit<ReflectionEntry, 'id' | 'createdAt'>) => void;
}) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [reflectOpen, setReflectOpen] = useState(false);

  const now = new Date();
  const dateLineFull = `יום ${DOW_FULL_HE[now.getDay()]}, ${now.getDate()} ב${MONTHS_HE[now.getMonth()]}`;
  const bestStreak = habits.reduce((m, h) => Math.max(m, streak(h.id)), 0);

  const doneSet = new Set(logs.map(l => `${l.habitId}|${l.date}`));
  const last6 = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return ymd(d);
  });

  const submitHabit = () => {
    const t = title.trim();
    if (!t) return;
    onAddHabit({ title: t, emoji: '🔥', frequency: 'daily', targetDays: [0, 1, 2, 3, 4, 5, 6], color: ACCENT });
    setTitle('');
    setAdding(false);
  };

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: 8 }}>
        <h1 style={{ margin: 0, fontSize: 28, fontWeight: 800 }}>הרגלים</h1>
        <span style={{ color: 'var(--tx3)', fontSize: 13 }}>{dateLineFull}</span>
      </div>

      {/* Streak hero */}
      <div style={{ marginTop: 18, background: 'var(--grad)', borderRadius: 14, padding: 20, color: 'var(--onAcc)',
        display: 'flex', alignItems: 'center', gap: 16, boxShadow: 'var(--shadow)',
        animation: 'vtFadeUp .5s .08s cubic-bezier(.2,.8,.2,1) backwards', position: 'relative', overflow: 'hidden' }}>
        <span style={{ width: 56, height: 56, borderRadius: 12, background: 'rgba(255,255,255,.14)',
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}><FlameIcon size={28} /></span>
        <div>
          <div style={{ fontSize: 26, fontWeight: 900, lineHeight: 1.1 }}>{bestStreak} ימי רצף</div>
          <div style={{ opacity: .85, fontSize: 13.5, marginTop: 2 }}>
            {bestStreak > 0 ? 'השיא הנוכחי שלך. המשך כך' : 'סמן הרגל היום כדי להתחיל רצף'}
          </div>
        </div>
      </div>

      {/* Habit cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 18 }}>
        {habits.length === 0 && (
          <div style={{ padding: '24px 0', textAlign: 'center', color: 'var(--tx3)', fontSize: 14 }}>עדיין אין הרגלים — הוסף אחד למטה</div>
        )}
        {habits.map((h, i) => {
          const done = isDoneToday(h.id);
          const dots = last6.map(date => doneSet.has(`${h.id}|${date}`));
          return (
            <div key={h.id} style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 20,
              padding: '16px 18px', animation: `vtFadeUp .5s ${0.12 + 0.06 * i}s cubic-bezier(.2,.8,.2,1) backwards` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ fontSize: 16.5, fontWeight: 700 }}>{h.emoji ? `${h.emoji} ` : ''}{h.title}</div>
                <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accB)', fontSize: 13, fontWeight: 700 }}>
                  <FlameMini size={14} />{streak(h.id)} ימים
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 14 }}>
                <div style={{ display: 'flex', gap: 7 }}>
                  {dots.map((d, j) => (
                    <span key={j} style={{ width: 13, height: 13, borderRadius: 99, transition: 'all .3s',
                      background: d ? 'var(--accB)' : 'var(--bg3)', border: '1px solid ' + (d ? 'transparent' : 'var(--line2)'),
                      animation: `vtPop .3s ${0.2 + 0.04 * j}s backwards` }} />
                  ))}
                  <span style={{ width: 13, height: 13, borderRadius: 99, transition: 'all .3s',
                    background: done ? 'var(--accB)' : 'transparent',
                    border: done ? '1px solid transparent' : '1.5px dashed var(--accB)', animation: 'vtPop .3s .48s backwards' }} />
                </div>
                <button onClick={() => onToggle(h.id)} className="vt-press" style={{ padding: '8px 18px', borderRadius: 999,
                  fontFamily: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all .25s',
                  background: done ? 'var(--grad)' : 'var(--soft)', color: done ? 'var(--onAcc)' : 'var(--accB)',
                  border: done ? '1px solid transparent' : '1px solid var(--line2)', boxShadow: done ? 'var(--shadow)' : 'none' }}>
                  {done ? '✓ בוצע' : 'בוצע היום'}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Reflection */}
      <div style={{ marginTop: 14, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14,
        padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14,
        animation: 'vtFadeUp .5s .3s cubic-bezier(.2,.8,.2,1) backwards' }}>
        <span style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--soft)', color: 'var(--accB)',
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ReflectIcon size={20} /></span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15.5, fontWeight: 700 }}>רפלקציה יומית</div>
          <div style={{ color: 'var(--tx3)', fontSize: 13, marginTop: 2 }}>
            {todayReflection ? 'הושלמה להיום — כל הכבוד' : 'כמה שאלות לסוף היום'}
          </div>
        </div>
        <button onClick={() => setReflectOpen(true)} className="vt-press" style={{ padding: '9px 20px', borderRadius: 999,
          background: 'var(--soft)', border: '1px solid var(--line2)', color: 'var(--accB)', fontFamily: 'inherit',
          fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>{todayReflection ? 'עדכן' : 'התחל'}</button>
      </div>

      {/* Add habit */}
      <button onClick={() => setAdding(true)} className="vt-press" style={{ width: '100%', marginTop: 22, height: 54,
        borderRadius: 12, background: 'var(--grad)', border: 'none', color: 'var(--onAcc)', fontFamily: 'inherit',
        fontSize: 17, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
        <PlusIcon size={18} />הוסף הרגל
      </button>

      {adding && (
        <Overlay onClose={() => setAdding(false)}>
          <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>הרגל חדש</div>
          <Field autoFocus placeholder="שם ההרגל" value={title} onChange={e => setTitle(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') submitHabit(); }} />
          <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
            <button onClick={() => setAdding(false)} style={ghostBtn}>ביטול</button>
            <button onClick={submitHabit} style={solidBtn}>הוסף</button>
          </div>
        </Overlay>
      )}

      {reflectOpen && (
        <ReflectionModal existing={todayReflection} onClose={() => setReflectOpen(false)}
          onSave={data => { onAddReflection(data); setReflectOpen(false); }} />
      )}
    </>
  );
}

function ReflectionModal({ existing, onClose, onSave }: {
  existing: ReflectionEntry | null;
  onClose: () => void;
  onSave: (d: Omit<ReflectionEntry, 'id' | 'createdAt'>) => void;
}) {
  const [gratitude, setGratitude] = useState(existing?.gratitude ?? '');
  const [learning, setLearning] = useState(existing?.learning ?? '');
  const [tomorrowFocus, setTomorrowFocus] = useState(existing?.tomorrowFocus ?? '');
  const [mood, setMood] = useState<1 | 2 | 3 | 4 | 5>(existing?.mood ?? 3);

  return (
    <Overlay onClose={onClose}>
      <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>רפלקציה יומית</div>
      <Label>על מה אני אסיר תודה?</Label>
      <Field value={gratitude} onChange={e => setGratitude(e.target.value)} placeholder="..." />
      <Label>מה למדתי היום?</Label>
      <Field value={learning} onChange={e => setLearning(e.target.value)} placeholder="..." />
      <Label>מיקוד למחר</Label>
      <Field value={tomorrowFocus} onChange={e => setTomorrowFocus(e.target.value)} placeholder="..." />
      <Label>מצב רוח</Label>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between' }}>
        {(['😞', '😕', '😐', '🙂', '😄'] as const).map((emo, i) => {
          const val = (i + 1) as 1 | 2 | 3 | 4 | 5;
          const active = mood === val;
          return (
            <button key={i} onClick={() => setMood(val)} className="vt-press" style={{ flex: 1, height: 46, borderRadius: 12,
              fontSize: 22, cursor: 'pointer', background: active ? 'var(--soft)' : 'var(--bg3)',
              border: active ? '1.5px solid var(--accB)' : '1px solid var(--line)' }}>{emo}</button>
          );
        })}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <button onClick={onClose} style={ghostBtn}>ביטול</button>
        <button onClick={() => onSave({ date: ymd(new Date()), gratitude, learning, tomorrowFocus, mood })} style={solidBtn}>שמור</button>
      </div>
    </Overlay>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div style={{ color: 'var(--tx2)', fontSize: 13, fontWeight: 600, margin: '14px 0 6px' }}>{children}</div>;
}

const ghostBtn: React.CSSProperties = {
  flex: 1, height: 48, borderRadius: 12, background: 'var(--bg3)', border: '1px solid var(--line)',
  color: 'var(--tx2)', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer',
};
const solidBtn: React.CSSProperties = {
  flex: 1, height: 48, borderRadius: 12, background: 'var(--grad)', border: 'none',
  color: 'var(--onAcc)', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadow)',
};
