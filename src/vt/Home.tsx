import React, { useMemo, useState } from 'react';
import { Task, Habit, Goal } from '../types';
import { DOW_FULL_HE, MONTHS_HE, greetingFor, ymd } from './theme';
import { MicIcon, SearchIcon, SparkleIcon, PlusIcon, ClockIcon, CheckIcon } from './icons';

type FilterKey = 'all' | 'urgent' | 'today' | 'done';

export default function Home({
  tasks, habits, goals, doneTodayCount, userName,
  onOpenChat, onOpenSearch, onNewRecording, onToggleTask,
}: {
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  doneTodayCount: number;
  userName: string;
  onOpenChat: () => void;
  onOpenSearch: () => void;
  onNewRecording: () => void;
  onToggleTask: (id: string, done: boolean) => void;
}) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const today = ymd(new Date());

  const filters: Record<FilterKey, (t: Task) => boolean> = useMemo(() => ({
    all: () => true,
    urgent: t => t.priority === 'high' && t.status !== 'done',
    today: t => t.reminder?.date === today && t.status !== 'done',
    done: t => t.status === 'done',
  }), [today]);

  const now = new Date();
  const greeting = greetingFor(now.getHours());
  const name = userName.trim() || 'חבר';
  const dateLine = `יום ${DOW_FULL_HE[now.getDay()]} · ${now.getDate()} ב${MONTHS_HE[now.getMonth()]}`;

  const tasksDone = tasks.filter(t => t.status === 'done').length;
  const tasksTotal = tasks.length;
  const habitsTotal = habits.length;
  const goalsTotal = goals.length;
  const goalsDone = goals.filter(g => g.status === 'completed').length;
  const openCount = tasksTotal - tasksDone;

  const frac = (n: number, d: number) => (d ? n / d : 0);
  const off = (circ: number, f: number) => circ * (1 - f);

  const chipDefs: { key: FilterKey; label: string }[] = [
    { key: 'all', label: 'הכל' }, { key: 'urgent', label: 'דחוף' },
    { key: 'today', label: 'היום' }, { key: 'done', label: 'הושלמו' },
  ];

  const visible = tasks.filter(filters[filter]);

  return (
    <>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button onClick={onOpenChat} className="vt-press" style={roundBtn('var(--grad)', 'var(--onAcc)', 'var(--shadow)')}>
          <MicIcon size={20} />
        </button>
        <div style={{ flex: 1, textAlign: 'center', color: 'var(--tx2)', fontSize: 13.5, fontWeight: 500 }}>{dateLine}</div>
        <button onClick={onOpenSearch} className="vt-press" style={roundBtn('var(--bg2)', 'var(--tx2)', 'none', '1px solid var(--line)')}>
          <SearchIcon size={18} />
        </button>
        <div style={{ width: 44, height: 44, borderRadius: 14, background: 'var(--grad)', border: '1px solid var(--line)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--onAcc)' }}>
          <MicIcon size={20} />
        </div>
      </div>

      <h1 style={{ margin: '26px 0 4px', fontSize: 34, fontWeight: 800, letterSpacing: '-.5px',
        animation: 'vtFadeUp .5s .05s cubic-bezier(.2,.8,.2,1) backwards' }}>{greeting}, {name}</h1>
      <div style={{ color: 'var(--tx2)', fontSize: 15, animation: 'vtFadeUp .5s .1s cubic-bezier(.2,.8,.2,1) backwards' }}>
        {openCount === 0 ? 'כל המשימות הושלמו — יום מצוין' : `${openCount} משימות פתוחות להיום`}
      </div>

      {/* Activity rings */}
      <div style={{ marginTop: 22, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14,
        padding: '20px 18px', display: 'flex', alignItems: 'center', gap: 20,
        animation: 'vtFadeUp .5s .12s cubic-bezier(.2,.8,.2,1) backwards' }}>
        <div style={{ position: 'relative', width: 190, height: 190, flex: 'none' }}>
          <Ring size={190} r={87.5} stroke="#C22740" dash={549.8} off={off(549.8, frac(tasksDone, tasksTotal))} anim="vtRingA 1.8s cubic-bezier(.4,0,.2,1)" />
          <Ring size={150} r={67.5} inset={20} stroke="#E14B63" dash={424.1} off={off(424.1, frac(doneTodayCount, habitsTotal))} anim="vtRingB 1.8s .2s cubic-bezier(.4,0,.2,1) backwards" />
          <Ring size={110} r={47.5} inset={40} stroke="#F08A99" dash={298.5} off={off(298.5, frac(goalsDone, goalsTotal))} anim="vtRingC 1.8s .4s cubic-bezier(.4,0,.2,1) backwards" />
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <RingStat label="משימות" color="#C22740" n={tasksDone} t={tasksTotal} delay=".3s" />
          <RingStat label="הרגלים" color="#E14B63" n={doneTodayCount} t={habitsTotal} delay=".38s" />
          <RingStat label="יעדים" color="#F08A99" n={goalsDone} t={goalsTotal} delay=".46s" />
        </div>
      </div>

      {/* Tasks header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '26px 0 12px',
        animation: 'vtFadeUp .5s .28s cubic-bezier(.2,.8,.2,1) backwards' }}>
        <h2 style={{ margin: 0, fontSize: 21, fontWeight: 800 }}>משימות</h2>
        <button onClick={onOpenChat} className="vt-press" style={{ width: 40, height: 40, borderRadius: 14, background: 'var(--soft)',
          border: '1px solid var(--line)', color: 'var(--accB)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
          <SparkleIcon size={18} />
        </button>
      </div>

      {/* Filter chips */}
      <div className="no-scrollbar" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4,
        animation: 'vtFadeUp .5s .32s cubic-bezier(.2,.8,.2,1) backwards' }}>
        {chipDefs.map(c => {
          const active = filter === c.key;
          const count = tasks.filter(filters[c.key]).length;
          return (
            <button key={c.key} onClick={() => setFilter(c.key)} className="vt-press"
              style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: 7, padding: '9px 15px', borderRadius: 999,
                cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600, transition: 'all .25s',
                background: active ? 'var(--grad)' : 'var(--bg2)', color: active ? 'var(--onAcc)' : 'var(--tx2)',
                border: active ? '1px solid transparent' : '1px solid var(--line)', boxShadow: active ? 'var(--shadow)' : 'none' }}>
              {c.label}
              <span style={{ minWidth: 20, height: 20, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 11, fontWeight: 700, padding: '0 5px',
                background: active ? 'rgba(255,255,255,.22)' : 'var(--soft)', color: active ? 'var(--onAcc)' : 'var(--accB)' }}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Task list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
        {visible.length === 0 && (
          <div style={{ padding: '28px 0', textAlign: 'center', color: 'var(--tx3)', fontSize: 14 }}>אין משימות להצגה</div>
        )}
        {visible.map((t, i) => {
          const done = t.status === 'done';
          const isToday = t.reminder?.date === today;
          const time = t.reminder?.time || (isToday ? 'היום' : 'ללא מועד');
          return (
            <div key={t.id} onClick={() => onToggleTask(t.id, !done)} className="vt-press"
              style={{ display: 'flex', alignItems: 'center', gap: 13, background: 'var(--bg2)', border: '1px solid var(--line)',
                borderRadius: 18, padding: '14px 16px', cursor: 'pointer', transition: 'transform .18s cubic-bezier(.16,1,.3,1),opacity .3s cubic-bezier(.16,1,.3,1)',
                opacity: done ? .62 : 1, animation: `vtFadeUp .45s ${0.05 * i}s cubic-bezier(.16,1,.3,1) backwards` }}>
              <div style={{ position: 'relative', width: 26, height: 26, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                flex: 'none', transition: 'all .25s cubic-bezier(.16,1,.3,1)', border: done ? '1px solid transparent' : '1.5px solid var(--line2)',
                background: done ? 'var(--grad)' : 'transparent', color: 'var(--onAcc)' }}>
                {done && <span className="vt-check-burst" />}
                {done && <span style={{ animation: 'vtPop .3s cubic-bezier(.16,1,.3,1)' }}><CheckIcon size={14} /></span>}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ position: 'relative', display: 'inline-block', fontSize: 15.5, fontWeight: 600,
                  color: done ? 'var(--tx3)' : 'var(--tx)', transition: 'color .3s cubic-bezier(.16,1,.3,1)' }}>
                  {t.title}
                  {done && <span className="vt-strike-line" />}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                  <span style={{ fontSize: 11.5, fontWeight: 600, color: 'var(--tx2)', background: 'var(--bg3)', borderRadius: 999, padding: '2px 9px' }}>{t.category}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--tx3)', fontSize: 12 }}>
                    <ClockIcon size={12} />{time}
                  </span>
                  {t.priority === 'high' && !done && (
                    <span style={{ color: 'var(--accB)', fontSize: 11.5, fontWeight: 700, background: 'var(--soft)', borderRadius: 999, padding: '2px 9px' }}>דחוף</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Jarvis CTA */}
      <button onClick={onOpenChat} className="vt-press vt-cta-glow" style={{ width: '100%', marginTop: 26, background: 'none', border: 'none',
        cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, color: 'inherit', fontFamily: 'inherit',
        animation: 'vtFadeUp .5s .4s cubic-bezier(.16,1,.3,1) backwards' }}>
        <span className="vt-cta-icon" style={{ width: 92, height: 92, borderRadius: 999, background: 'var(--soft)', border: '1px solid var(--line2)',
          color: 'var(--accB)', alignItems: 'center', justifyContent: 'center' }}>
          <MicIcon size={34} />
        </span>
        <span style={{ fontSize: 21, fontWeight: 800 }}>שוחח עם ג׳רוויס</span>
        <span style={{ color: 'var(--tx3)', fontSize: 14, marginTop: -6 }}>לחץ לעזרה ותכנון</span>
      </button>

      {/* Add task */}
      <button onClick={onNewRecording} className="vt-press vt-cta-glow" style={{ width: '100%', marginTop: 22, height: 54, borderRadius: 12,
        background: 'var(--grad)', border: 'none', color: 'var(--onAcc)', fontFamily: 'inherit', fontSize: 17, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, cursor: 'pointer', boxShadow: 'var(--shadow)' }}>
        <span className="vt-cta-icon"><PlusIcon size={18} /></span>הוסף משימה<span className="vt-cta-icon"><MicIcon size={16} /></span>
      </button>
    </>
  );
}

function roundBtn(bg: string, color: string, shadow: string, border = 'none'): React.CSSProperties {
  return { width: 44, height: 44, borderRadius: 999, background: bg, border, color,
    display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: shadow };
}

function Ring({ size, r, stroke, dash, off, anim, inset = 0 }: {
  size: number; r: number; stroke: string; dash: number; off: number; anim: string; inset?: number;
}) {
  const c = size / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}
      style={{ position: 'absolute', top: inset, right: inset, transform: 'rotate(-90deg)' }}>
      <circle cx={c} cy={c} r={r} fill="none" stroke="var(--soft)" strokeWidth={15} />
      <circle cx={c} cy={c} r={r} fill="none" stroke={stroke} strokeWidth={15} strokeLinecap="round"
        strokeDasharray={dash} strokeDashoffset={off} style={{ animation: anim, transition: 'stroke-dashoffset .6s' }} />
    </svg>
  );
}

function RingStat({ label, color, n, t, delay }: { label: string; color: string; n: number; t: number; delay: string }) {
  return (
    <div style={{ animation: `vtFadeUp .5s ${delay} cubic-bezier(.2,.8,.2,1) backwards` }}>
      <div style={{ color: 'var(--tx3)', fontSize: 12, fontWeight: 600, letterSpacing: '.3px' }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color, lineHeight: 1.2 }}>
        {n}<span style={{ fontSize: 13, fontWeight: 500, color: 'var(--tx3)' }}> / {t}</span>
      </div>
    </div>
  );
}
