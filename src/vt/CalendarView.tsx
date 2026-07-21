import React, { useMemo, useState } from 'react';
import { Task } from '../types';
import { DOW_HE, DOW_FULL_HE, MONTHS_HE, ymd } from './theme';
import { ChevronLeft, ChevronRight } from './icons';

type View = 'day' | 'week' | 'month';
interface Evt { date: string; start: number; dur: number; title: string; time: string; done: boolean; }

const HOUR_START = 6;
const HOURS = 9; // 6:00 – 15:00

export default function CalendarView({ tasks }: { tasks: Task[] }) {
  const [view, setView] = useState<View>('week');
  const [anchor, setAnchor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => ymd(new Date()));

  const events: Evt[] = useMemo(() => tasks
    .filter(t => t.reminder?.date)
    .map(t => {
      const [h, m] = (t.reminder!.time || '09:00').split(':').map(Number);
      return {
        date: t.reminder!.date, start: h + (m || 0) / 60, dur: 1,
        title: t.title, time: t.reminder!.time || '', done: t.status === 'done',
      };
    }), [tasks]);

  const shift = (dir: number) => {
    const d = new Date(anchor);
    if (view === 'month') d.setMonth(d.getMonth() + dir);
    else if (view === 'week') d.setDate(d.getDate() + dir * 7);
    else d.setDate(d.getDate() + dir);
    setAnchor(d);
    if (view === 'day') setSelected(ymd(d));
  };

  const monthLabel = `${MONTHS_HE[anchor.getMonth()]} ${anchor.getFullYear()}`;
  const arrow = (dir: number, icon: React.ReactNode) => (
    <button onClick={() => shift(dir)} className="vt-press" style={{ width: 40, height: 40, borderRadius: 999,
      background: 'var(--bg2)', border: '1px solid var(--line)', color: 'var(--tx2)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{icon}</button>
  );

  return (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 }}>
        {arrow(-1, <ChevronLeft size={16} />)}
        <div style={{ fontSize: 19, fontWeight: 800 }}>{monthLabel}</div>
        {arrow(1, <ChevronRight size={16} />)}
      </div>

      {/* View tabs */}
      <div style={{ display: 'flex', background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 999,
        padding: 4, marginTop: 14 }}>
        {(['day', 'week', 'month'] as View[]).map(v => {
          const active = view === v;
          return (
            <button key={v} onClick={() => setView(v)} style={{ flex: 1, padding: '9px 0', borderRadius: 999, border: 'none',
              cursor: 'pointer', fontFamily: 'inherit', fontSize: 14, fontWeight: 700, transition: 'all .3s',
              background: active ? 'var(--grad)' : 'transparent', color: active ? 'var(--onAcc)' : 'var(--tx2)',
              boxShadow: active ? 'var(--shadow)' : 'none' }}>
              {v === 'day' ? 'יום' : v === 'week' ? 'שבוע' : 'חודש'}
            </button>
          );
        })}
      </div>

      {view === 'week' && <WeekView anchor={anchor} events={events} onPickDay={(d) => { setSelected(d); setView('day'); }} />}
      {view === 'day' && <DayView day={selected} events={events} />}
      {view === 'month' && <MonthView anchor={anchor} events={events} onPickDay={(d) => { setSelected(d); setView('day'); }} />}
    </>
  );
}

function weekStart(d: Date): Date {
  const s = new Date(d);
  s.setDate(s.getDate() - s.getDay()); // Sunday
  s.setHours(0, 0, 0, 0);
  return s;
}

function WeekView({ anchor, events, onPickDay }: { anchor: Date; events: Evt[]; onPickDay: (d: string) => void }) {
  const start = weekStart(anchor);
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  const todayStr = ymd(new Date());
  const dayStrs = days.map(ymd);

  const weekEvents = events.filter(e => dayStrs.includes(e.date));
  const now = new Date();
  const showNow = dayStrs.includes(todayStr);
  const nowH = now.getHours() + now.getMinutes() / 60;
  const nowPct = Math.min(97, Math.max(1, (nowH - HOUR_START) / HOURS * 100));

  return (
    <>
      <div style={{ display: 'flex', marginTop: 16, padding: '0 2px' }}>
        {days.map((d, i) => {
          const isToday = ymd(d) === todayStr;
          return (
            <button key={i} onClick={() => onPickDay(ymd(d))} style={{ flex: 1, display: 'flex', flexDirection: 'column',
              alignItems: 'center', gap: 6, background: 'none', border: 'none', cursor: 'pointer' }}>
              <span style={{ color: 'var(--tx3)', fontSize: 11.5 }}>{DOW_HE[i]}</span>
              <span style={{ width: 34, height: 34, borderRadius: 999, display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 15, fontWeight: 700, background: isToday ? 'var(--grad)' : 'transparent',
                color: isToday ? 'var(--onAcc)' : 'var(--tx)', boxShadow: isToday ? 'var(--shadow)' : 'none' }}>{d.getDate()}</span>
            </button>
          );
        })}
      </div>

      <div style={{ position: 'relative', marginTop: 14, animation: 'vtFadeIn .5s' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '38px repeat(7,1fr)', gridTemplateRows: `repeat(${HOURS * 2},26px)`,
          borderTop: '1px solid var(--line)' }}>
          {Array.from({ length: HOURS }, (_, i) => (
            <div key={i} style={{ gridColumn: '1', gridRow: `${i * 2 + 1} / span 2`, color: 'var(--tx3)', fontSize: 10.5,
              paddingLeft: 6, transform: 'translateY(-7px)' }}>{String(HOUR_START + i).padStart(2, '0')}:00</div>
          ))}
          {weekEvents.map((e, i) => {
            const col = dayStrs.indexOf(e.date) + 2;
            const startClamped = Math.min(HOUR_START + HOURS - 1, Math.max(HOUR_START, e.start));
            const row = (startClamped - HOUR_START) * 2 + 1;
            return (
              <div key={i} style={{ gridColumn: String(col), gridRow: `${row} / span ${Math.max(1, e.dur * 2)}`,
                background: 'var(--soft2)', borderRight: '3px solid var(--accB)', borderRadius: 8, padding: '4px 6px',
                margin: '1px 2px', overflow: 'hidden', zIndex: 1, color: 'var(--tx)', opacity: e.done ? 0.55 : 1,
                animation: `vtPop .4s ${0.15 + 0.08 * i}s cubic-bezier(.2,.8,.2,1) backwards` }}>
                <div style={{ fontWeight: 700, fontSize: 11, lineHeight: 1.25, textDecoration: e.done ? 'line-through' : 'none' }}>{e.title}</div>
                <div style={{ opacity: .7, fontSize: 10 }}>{e.time}</div>
              </div>
            );
          })}
        </div>
        <div style={{ position: 'absolute', top: 0, right: 38, left: 0, height: '100%', pointerEvents: 'none',
          background: 'repeating-linear-gradient(to bottom,transparent 0 51px,var(--line) 51px 52px)' }} />
        {showNow && (
          <div style={{ position: 'absolute', right: 38, left: 0, top: nowPct + '%', height: 1.5, background: 'var(--accB)',
            animation: 'vtNowBlink 2.4s infinite' }}>
            <span style={{ position: 'absolute', right: -4, top: -3.5, width: 8, height: 8, borderRadius: 999, background: 'var(--accB)' }} />
          </div>
        )}
      </div>
    </>
  );
}

function DayView({ day, events }: { day: string; events: Evt[] }) {
  const d = new Date(day + 'T00:00:00');
  const list = events.filter(e => e.date === day).sort((a, b) => a.start - b.start);
  return (
    <div style={{ marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10, animation: 'vtFadeIn .4s' }}>
      <div style={{ color: 'var(--tx2)', fontSize: 14, fontWeight: 600 }}>
        יום {DOW_FULL_HE[d.getDay()]}, {d.getDate()} ב{MONTHS_HE[d.getMonth()]}
      </div>
      {list.length === 0 && <div style={{ padding: '20px 0', textAlign: 'center', color: 'var(--tx3)', fontSize: 14 }}>אין אירועים ביום זה</div>}
      {list.map((e, i) => (
        <div key={i} style={{ display: 'flex', gap: 12, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 16,
          padding: '14px 16px', opacity: e.done ? 0.6 : 1, animation: `vtFadeUp .4s ${0.06 * i}s backwards` }}>
          <div style={{ width: 3.5, alignSelf: 'stretch', borderRadius: 99, background: 'var(--accB)' }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15, textDecoration: e.done ? 'line-through' : 'none' }}>{e.title}</div>
            <div style={{ color: 'var(--tx3)', fontSize: 12.5, marginTop: 2 }}>{e.time || '—'}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function MonthView({ anchor, events, onPickDay }: { anchor: Date; events: Evt[]; onPickDay: (d: string) => void }) {
  const year = anchor.getFullYear(), month = anchor.getMonth();
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const lead = first.getDay(); // Sunday=0
  const todayStr = ymd(new Date());
  const evtDays = new Set(events.map(e => e.date));

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < lead; i++) cells.push(<div key={'x' + i} style={{ height: 44 }} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const ds = ymd(new Date(year, month, d));
    const isToday = ds === todayStr;
    const hasEvt = evtDays.has(ds) && !isToday;
    cells.push(
      <div key={d} onClick={() => onPickDay(ds)} style={{ height: 44, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', borderRadius: 12, fontSize: 14, fontWeight: isToday ? 800 : 500,
        cursor: 'pointer', background: isToday ? 'var(--grad)' : 'transparent', color: isToday ? 'var(--onAcc)' : 'var(--tx)',
        boxShadow: isToday ? 'var(--shadow)' : 'none', animation: `vtFadeIn .4s ${d * 8}ms backwards` }}>
        {d}
        {hasEvt && <span style={{ width: 4, height: 4, borderRadius: 99, background: 'var(--accB)', marginTop: 2 }} />}
      </div>
    );
  }

  return (
    <div style={{ marginTop: 16, animation: 'vtFadeIn .4s' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2, color: 'var(--tx3)', fontSize: 11.5,
        textAlign: 'center', marginBottom: 8 }}>
        {DOW_HE.map(w => <span key={w}>{w}</span>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7,1fr)', gap: 2 }}>{cells}</div>
    </div>
  );
}
