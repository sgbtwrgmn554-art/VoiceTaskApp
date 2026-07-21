import React, { useState } from 'react';
import { AppSettings, Task, Habit, Goal, HabitLog, LifeDomain, VoiceShortcut, TaskPriority, ThemeMode } from '../types';
import { DOW_HE, ACCENT, ymd } from './theme';
import { SectionTitle, Toggle, Divider, Overlay, Field } from './ui';
import { MoonIcon, SunIcon, EditIcon, CloseIcon, CheckIcon, ChevronDown, PlusIcon } from './icons';

// ── enum ⇄ Hebrew label maps ────────────────────────────────────────────────
const PRIORITY: [TaskPriority, string][] = [['low', 'נמוכה'], ['medium', 'בינונית'], ['high', 'גבוהה']];
const SORT: [AppSettings['defaultSort'], string][] = [['createdAt', 'תאריך'], ['priority', 'עדיפות'], ['dueDate', 'יעד'], ['title', 'שם']];
const AILANG: [AppSettings['aiLanguage'], string][] = [['hebrew', 'עברית'], ['english', 'English'], ['auto', 'אוטו']];
const AISTYLE: [AppSettings['aiStyle'], string][] = [['detailed', 'מפורט'], ['brief', 'קצר']];
const HISTORY: [number, string][] = [[50, '50 הודעות'], [100, '100 הודעות'], [200, '200 הודעות'], [9999, 'ללא הגבלה']];
const PERSONAS: { key: AppSettings['jarvisMode']; n: string; d: string }[] = [
  { key: 'drill', n: 'סמל', d: 'אין תירוצים. כל דחייה = כישלון. ידחוף אותך ללא רחמים — מושלם אם אתה רוצה תוצאות בכוח.' },
  { key: 'coach', n: 'מאמן', d: 'נוקשה אבל הגיוני. מדחיף חזק, מאמין בך, מבין שיש ימים קשים אבל לא מקבל התמוטטות.' },
  { key: 'friend', n: 'חבר', d: 'ישיר ואמיתי. אומר את האמת בלי לחץ יתר, תומך ומקשיב. מאוזן ונוח.' },
  { key: 'gentle', n: 'מעודד', d: 'תמיד רואה את הטוב. מחזק כל התקדמות גם הקטנה. לא שופט לעולם. מתאים לימים קשים.' },
];
const FEEDBACK: { key: AppSettings['appearanceLevel']; n: string; d: string }[] = [
  { key: 'harsh', n: 'מראה', d: 'ישיר לחלוטין, ללא עיגול פינות' },
  { key: 'balanced', n: 'מאוזן', d: 'חוזקות + מה לשפר' },
  { key: 'gentle', n: 'עדין', d: 'מעודד עם הצעות רכות' },
];

export default function Profile({
  settings, tasks, habits, goals, logs, streak,
  onUpdateSettings, onAddDomain, onRemoveDomain, onAddCategory, onRemoveCategory,
  onAddShortcut, onRemoveShortcut, onLogout,
}: {
  settings: AppSettings;
  tasks: Task[];
  habits: Habit[];
  goals: Goal[];
  logs: HabitLog[];
  streak: (id: string) => number;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddDomain: (d: Omit<LifeDomain, 'id'>) => void;
  onRemoveDomain: (id: string) => void;
  onAddCategory: (name: string) => void;
  onRemoveCategory: (name: string) => void;
  onAddShortcut: (sc: Omit<VoiceShortcut, 'id'>) => void;
  onRemoveShortcut: (id: string) => void;
  onLogout: () => void;
}) {
  const [editName, setEditName] = useState(false);
  const [nameDraft, setNameDraft] = useState(settings.userName);
  const [menuOpen, setMenuOpen] = useState(false);
  const [catModal, setCatModal] = useState(false);
  const [domainModal, setDomainModal] = useState(false);
  const [shortcutModal, setShortcutModal] = useState(false);

  const dark = settings.themeMode === 'dark';
  const name = settings.userName.trim() || 'חבר';
  const initial = name.charAt(0) || 'ח';

  const saveName = () => { onUpdateSettings({ userName: nameDraft.trim() }); setEditName(false); };

  // stats
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7);
  const doneThisWeek = tasks.filter(t => t.status === 'done' && new Date(t.updatedAt) >= weekAgo).length;
  const openCount = tasks.filter(t => t.status !== 'done').length;
  const allMs = goals.flatMap(g => g.milestones);
  const goalsPct = allMs.length ? Math.round(allMs.filter(m => m.completed).length / allMs.length * 100)
    : (goals.length ? Math.round(goals.filter(g => g.status === 'completed').length / goals.length * 100) : 0);
  const bestStreak = habits.reduce((m, h) => Math.max(m, streak(h.id)), 0);

  const last7 = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); return d; });
  const doneByDay = last7.map(d => tasks.filter(t => t.status === 'done' && t.updatedAt.slice(0, 10) === ymd(d)).length);
  const maxDone = Math.max(1, ...doneByDay);

  return (
    <>
      <h1 style={{ margin: '8px 0 4px', fontSize: 28, fontWeight: 800 }}>הגדרות</h1>
      <div style={{ color: 'var(--tx2)', fontSize: 14.5 }}>התאם את האפליקציה לעצמך</div>

      {/* Identity card */}
      <div style={{ marginTop: 18, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14,
        padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 14,
        animation: 'vtFadeUp .5s .05s cubic-bezier(.2,.8,.2,1) backwards' }}>
        <span style={{ width: 48, height: 48, borderRadius: 999, background: 'var(--grad)', color: 'var(--onAcc)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, fontWeight: 800 }}>{initial}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: 'var(--tx3)', fontSize: 12 }}>שם</div>
          {editName ? (
            <input autoFocus value={nameDraft} onChange={e => setNameDraft(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') saveName(); }}
              style={{ width: '100%', background: 'none', border: 'none', borderBottom: '1.5px solid var(--accB)',
                color: 'var(--tx)', fontFamily: 'inherit', fontSize: 17, fontWeight: 700, padding: '2px 0', outline: 'none' }} />
          ) : (
            <div style={{ fontSize: 17, fontWeight: 700 }}>{name}</div>
          )}
        </div>
        <button onClick={() => { if (editName) saveName(); else { setNameDraft(settings.userName); setEditName(true); } }}
          className="vt-press" style={{ padding: '8px 18px', borderRadius: 999, background: 'var(--soft)', border: '1px solid var(--line2)',
            color: 'var(--accB)', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 700, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 6 }}>
          <EditIcon size={13} />{editName ? 'שמור' : 'ערוך'}
        </button>
        <button onClick={() => setMenuOpen(o => !o)} className="vt-press" style={{ width: 32, height: 32, borderRadius: 99,
          background: 'none', border: 'none', color: 'var(--tx3)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <ChevronDown size={15} style={{ transition: 'transform .25s', transform: menuOpen ? 'rotate(180deg)' : 'none' }} />
        </button>
      </div>

      {menuOpen && (
        <div style={{ marginTop: 8, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 8,
          animation: 'vtFadeUp .25s cubic-bezier(.2,.8,.2,1)' }}>
          <MenuRow label="מודל" badge="J.A.R.V.I.S" />
          <MenuRow label="מנוי" badge="PRO" />
          <div onClick={onLogout} style={{ display: 'flex', alignItems: 'center', gap: 11, padding: 12, borderRadius: 10, cursor: 'pointer' }}>
            <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: 'var(--accB)' }}>התנתק</span>
          </div>
        </div>
      )}

      {/* Appearance */}
      <SectionTitle delay={0.1}>מראה</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: '16px 18px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div>
          <div style={{ fontSize: 15.5, fontWeight: 700 }}>ערכת נושא</div>
          <div style={{ color: 'var(--tx3)', fontSize: 12.5, marginTop: 2 }}>{dark ? 'מצב כהה — אדום ושחור' : 'מצב בהיר — אדום ולבן'}</div>
        </div>
        <div style={{ display: 'flex', background: 'var(--bg3)', border: '1px solid var(--line)', borderRadius: 999, padding: 4, gap: 2 }}>
          <ModeBtn active={dark} onClick={() => onUpdateSettings({ themeMode: 'dark' as ThemeMode })} icon={<MoonIcon size={15} />} label="כהה" />
          <ModeBtn active={!dark} onClick={() => onUpdateSettings({ themeMode: 'light' as ThemeMode })} icon={<SunIcon size={15} />} label="בהיר" />
        </div>
      </div>

      {/* Statistics */}
      <SectionTitle delay={0.15}>סטטיסטיקות</SectionTitle>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <StatCard label="בוצעו השבוע" value={doneThisWeek} unit="משימות" />
        <StatCard label="פתוחות" value={openCount} unit="משימות" />
        <StatCard label="יעדים" value={`${goalsPct}%`} unit="הושלמו" />
        <StatCard label="רצף נוכחי" value={bestStreak} unit="ימים" />
      </div>
      <div style={{ marginTop: 12, background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <div style={{ color: 'var(--tx2)', fontSize: 13.5, fontWeight: 600 }}>משימות לפי יום (7 ימים)</div>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 92, marginTop: 16 }}>
          {doneByDay.map((v, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 7, height: '100%', justifyContent: 'flex-end' }}>
              <div style={{ width: '100%', maxWidth: 26, height: Math.round(v / maxDone * 72) + 'px', borderRadius: 7, transformOrigin: 'bottom',
                background: i === 6 ? 'var(--grad)' : 'var(--soft2)', animation: `vtBarUp .7s ${0.3 + 0.07 * i}s cubic-bezier(.2,.8,.2,1) backwards` }} />
              <span style={{ color: 'var(--tx3)', fontSize: 11 }}>{DOW_HE[last7[i].getDay()]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Tasks */}
      <SectionTitle delay={0.2}>משימות</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 15.5, fontWeight: 700 }}>קטגוריות</div>
          <button onClick={() => setCatModal(true)} className="vt-press" style={smallPill}>
            <EditIcon size={12} />ערוך
          </button>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {settings.customCategories.map(c => (
            <button key={c} onClick={() => onUpdateSettings({ defaultCategory: c })} className="vt-press"
              style={chip(settings.defaultCategory === c)}>{c}</button>
          ))}
        </div>
        <div style={{ color: 'var(--tx3)', fontSize: 12, marginTop: 12 }}>לחץ על קטגוריה לבחירת ברירת מחדל</div>
        <Divider />
        <Row label="עדיפות ברירת מחדל">
          <Seg options={PRIORITY.map(([k, l]) => ({ key: k, label: l }))} value={settings.defaultPriority} onPick={k => onUpdateSettings({ defaultPriority: k })} />
        </Row>
        <Divider />
        <Row label="מיון משימות">
          <Seg options={SORT.map(([k, l]) => ({ key: k, label: l }))} value={settings.defaultSort} onPick={k => onUpdateSettings({ defaultSort: k })} />
        </Row>
        <Divider />
        <Row label="הצג משימות שהושלמו">
          <Toggle on={settings.showCompleted} onClick={() => onUpdateSettings({ showCompleted: !settings.showCompleted })} />
        </Row>
      </div>

      {/* Reminders */}
      <SectionTitle>תזכורות</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <Row label="שעת תזכורת ברירת מחדל">
          <TimeInput value={settings.defaultReminderTime} onChange={v => onUpdateSettings({ defaultReminderTime: v })} />
        </Row>
        <Divider />
        <Row label="מספר WhatsApp" sub="לתזכורות בוואטסאפ">
          <input value={settings.whatsappPhone} onChange={e => onUpdateSettings({ whatsappPhone: e.target.value })}
            placeholder="+972…" dir="ltr" style={{ padding: '9px 16px', borderRadius: 10, background: 'var(--bg3)', border: '1px solid var(--line)',
              fontSize: 13.5, color: 'var(--tx2)', fontFamily: 'inherit', outline: 'none', width: 160, textAlign: 'left' }} />
        </Row>
      </div>

      {/* Morning check-in */}
      <SectionTitle>צ׳ק-אין בוקר</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <Row label="הפעל צ׳ק-אין יומי">
          <Toggle on={settings.morningCheckInEnabled} onClick={() => onUpdateSettings({ morningCheckInEnabled: !settings.morningCheckInEnabled })} />
        </Row>
        <Divider />
        <Row label="שעת צ׳ק-אין">
          <TimeInput value={settings.morningCheckInTime} onChange={v => onUpdateSettings({ morningCheckInTime: v })} />
        </Row>
      </div>

      {/* Life areas */}
      <SectionTitle>תחומי חיים</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: '8px 18px' }}>
        {settings.customDomains.map(a => (
          <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '13px 0', borderBottom: '1px solid var(--line)' }}>
            <span style={{ width: 14, height: 14, borderRadius: 99, background: a.color, flex: 'none' }} />
            <span style={{ flex: 1, fontSize: 15, fontWeight: 600 }}>{a.emoji} {a.label}</span>
            <button onClick={() => onRemoveDomain(a.id)} className="vt-press" style={xBtn}><CloseIcon size={13} /></button>
          </div>
        ))}
        <button onClick={() => setDomainModal(true)} className="vt-press" style={dashedBtn}>+ הוסף תחום חיים</button>
      </div>

      {/* AI */}
      <SectionTitle>בינה מלאכותית</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <Row label="שפת AI" sub="שפה שבה AI יענה לך">
          <Seg options={AILANG.map(([k, l]) => ({ key: k, label: l }))} value={settings.aiLanguage} onPick={k => onUpdateSettings({ aiLanguage: k })} />
        </Row>
        <Divider />
        <Row label="סגנון תשובות">
          <Seg options={AISTYLE.map(([k, l]) => ({ key: k, label: l }))} value={settings.aiStyle} onPick={k => onUpdateSettings({ aiStyle: k })} />
        </Row>
        <Divider />
        <Row label="סיווג אוטומטי" sub="סיווג הקלטה אוטומטית עם AI">
          <Toggle on={settings.autoClassify} onClick={() => onUpdateSettings({ autoClassify: !settings.autoClassify })} />
        </Row>
        <Divider />
        <Row label="גבול היסטוריית שיחה">
          <Seg options={HISTORY.map(([k, l]) => ({ key: String(k), label: l }))} value={String(settings.chatHistoryLimit)}
            onPick={k => onUpdateSettings({ chatHistoryLimit: Number(k) })} />
        </Row>
      </div>

      {/* JARVIS persona */}
      <SectionTitle>אישיות J.A.R.V.I.S</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <div style={{ color: 'var(--tx2)', fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>רמת אימון — איך JARVIS ידבר אליך</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {PERSONAS.map(p => {
            const active = settings.jarvisMode === p.key;
            return (
              <div key={p.key} onClick={() => onUpdateSettings({ jarvisMode: p.key })} className="vt-press"
                style={{ borderRadius: 14, padding: '14px 16px', cursor: 'pointer', transition: 'all .25s',
                  background: active ? 'var(--soft)' : 'var(--bg3)', border: active ? '1.5px solid var(--accB)' : '1px solid var(--line)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 15.5, fontWeight: 700 }}>{p.n}</span>
                  {active && <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: 'var(--accB)', fontSize: 12.5, fontWeight: 700 }}>
                    <CheckIcon size={13} />פעיל</span>}
                </div>
                <div style={{ color: 'var(--tx2)', fontSize: 13, lineHeight: 1.55, marginTop: 5 }}>{p.d}</div>
              </div>
            );
          })}
        </div>
        <Divider />
        <div style={{ color: 'var(--tx2)', fontSize: 13.5, fontWeight: 600, marginBottom: 12 }}>רמת פידבק על תמונה — כמה ישיר JARVIS יהיה על המראה שלך</div>
        <div style={{ display: 'flex', gap: 9 }}>
          {FEEDBACK.map(f => {
            const active = settings.appearanceLevel === f.key;
            return (
              <div key={f.key} onClick={() => onUpdateSettings({ appearanceLevel: f.key })} className="vt-press"
                style={{ flex: 1, borderRadius: 12, padding: 12, cursor: 'pointer', textAlign: 'center', transition: 'all .25s',
                  background: active ? 'var(--soft)' : 'var(--bg3)', border: active ? '1.5px solid var(--accB)' : '1px solid var(--line)' }}>
                <div style={{ fontSize: 14.5, fontWeight: 700 }}>{f.n}</div>
                <div style={{ color: 'var(--tx2)', fontSize: 11.5, lineHeight: 1.45, marginTop: 4 }}>{f.d}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Voice shortcuts */}
      <SectionTitle>קיצורי דרך קוליים</SectionTitle>
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: 18 }}>
        <div style={{ color: 'var(--tx2)', fontSize: 13.5, marginBottom: 12 }}>אמור את המילה הקסומה — JARVIS יבצע אוטומטית</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
          {settings.voiceShortcuts.map(sc => (
            <div key={sc.id} style={{ background: 'var(--bg3)', border: '1px solid var(--line)', borderRadius: 12, padding: '13px 15px', display: 'flex', alignItems: 'flex-start', gap: 11 }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span style={{ padding: '3px 11px', borderRadius: 999, background: 'var(--soft)', color: 'var(--accB)', fontSize: 12.5, fontWeight: 700, whiteSpace: 'nowrap', flex: 'none' }}>"{sc.trigger}"</span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{sc.description}</span>
                </div>
                <div style={{ color: 'var(--tx3)', fontSize: 12, marginTop: 5 }}>{sc.prompt}</div>
              </div>
              <button onClick={() => onRemoveShortcut(sc.id)} className="vt-press" style={{ ...xBtn, width: 26, height: 26 }}><CloseIcon size={12} /></button>
            </div>
          ))}
        </div>
        <button onClick={() => setShortcutModal(true)} className="vt-press" style={dashedBtn}>+ הוסף קיצור דרך</button>
      </div>

      {/* Logout */}
      <button onClick={onLogout} className="vt-press" style={{ width: '100%', marginTop: 26, height: 50, borderRadius: 12,
        background: 'var(--bg2)', border: '1px solid var(--line2)', color: 'var(--accB)', fontFamily: 'inherit',
        fontSize: 15.5, fontWeight: 700, cursor: 'pointer' }}>התנתק</button>

      {/* Modals */}
      {catModal && (
        <CategoryModal categories={settings.customCategories} onClose={() => setCatModal(false)}
          onAdd={onAddCategory} onRemove={onRemoveCategory} />
      )}
      {domainModal && (
        <DomainModal onClose={() => setDomainModal(false)} onAdd={(label, emoji) => { onAddDomain({ label, emoji, color: ACCENT }); setDomainModal(false); }} />
      )}
      {shortcutModal && (
        <ShortcutModal onClose={() => setShortcutModal(false)}
          onAdd={(trigger, description, prompt) => { onAddShortcut({ trigger, description, prompt }); setShortcutModal(false); }} />
      )}
    </>
  );
}

// ── Small building blocks ───────────────────────────────────────────────────
function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
      <div>
        <div style={{ fontSize: 14.5, fontWeight: 600 }}>{label}</div>
        {sub && <div style={{ color: 'var(--tx3)', fontSize: 12, marginTop: 2 }}>{sub}</div>}
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string>({ options, value, onPick }: { options: { key: T; label: string }[]; value: T; onPick: (k: T) => void }) {
  return (
    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
      {options.map(o => {
        const active = value === o.key;
        return (
          <button key={o.key} onClick={() => onPick(o.key)} className="vt-press" style={{ padding: '7px 14px', borderRadius: 999, cursor: 'pointer',
            fontFamily: 'inherit', fontSize: 13, fontWeight: 600, transition: 'all .2s',
            background: active ? 'var(--grad)' : 'var(--bg3)', color: active ? 'var(--onAcc)' : 'var(--tx2)',
            border: active ? '1px solid transparent' : '1px solid var(--line)' }}>{o.label}</button>
        );
      })}
    </div>
  );
}

function ModeBtn({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button onClick={onClick} className="vt-press" style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 15px', borderRadius: 999,
      border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 13, fontWeight: 700, transition: 'all .3s',
      background: active ? 'var(--grad)' : 'transparent', color: active ? 'var(--onAcc)' : 'var(--tx3)', boxShadow: active ? 'var(--shadow)' : 'none' }}>
      {icon}{label}
    </button>
  );
}

function StatCard({ label, value, unit }: { label: string; value: React.ReactNode; unit: string }) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 12, padding: 16 }}>
      <div style={{ color: 'var(--tx3)', fontSize: 12.5 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 900, marginTop: 4 }}>{value} <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--tx2)' }}>{unit}</span></div>
    </div>
  );
}

function MenuRow({ label, badge }: { label: string; badge: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: 12, borderRadius: 10 }}>
      <span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>{label}</span>
      <span style={{ padding: '3px 10px', borderRadius: 7, background: 'var(--soft)', color: 'var(--accB)', fontSize: 11.5, fontWeight: 700 }}>{badge}</span>
    </div>
  );
}

function TimeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input type="time" value={value} onChange={e => onChange(e.target.value)}
      style={{ padding: '8px 14px', borderRadius: 10, background: 'var(--bg3)', border: '1px solid var(--line)',
        fontSize: 15, fontWeight: 700, color: 'var(--tx)', fontFamily: 'inherit', outline: 'none', colorScheme: 'inherit' as any }} />
  );
}

const chip = (active: boolean): React.CSSProperties => ({
  padding: '8px 18px', borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit', fontSize: 13.5, fontWeight: 600, transition: 'all .25s',
  background: active ? 'var(--grad)' : 'var(--bg3)', color: active ? 'var(--onAcc)' : 'var(--tx2)',
  border: active ? '1px solid transparent' : '1px solid var(--line)', boxShadow: active ? 'var(--shadow)' : 'none',
});
const smallPill: React.CSSProperties = {
  padding: '7px 16px', borderRadius: 999, background: 'var(--soft)', border: '1px solid var(--line2)', color: 'var(--accB)',
  fontFamily: 'inherit', fontSize: 13, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
};
const xBtn: React.CSSProperties = {
  width: 28, height: 28, borderRadius: 99, background: 'none', border: 'none', color: 'var(--tx3)', cursor: 'pointer',
  display: 'flex', alignItems: 'center', justifyContent: 'center', flex: 'none',
};
const dashedBtn: React.CSSProperties = {
  width: '100%', margin: '14px 0', height: 48, borderRadius: 12, background: 'none', border: '1.5px dashed var(--line2)',
  color: 'var(--tx2)', fontFamily: 'inherit', fontSize: 14.5, fontWeight: 600, cursor: 'pointer',
};

// ── Modals ──────────────────────────────────────────────────────────────────
const ghostBtn: React.CSSProperties = { flex: 1, height: 48, borderRadius: 12, background: 'var(--bg3)', border: '1px solid var(--line)', color: 'var(--tx2)', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer' };
const solidBtn: React.CSSProperties = { flex: 1, height: 48, borderRadius: 12, background: 'var(--grad)', border: 'none', color: 'var(--onAcc)', fontFamily: 'inherit', fontSize: 15, fontWeight: 700, cursor: 'pointer', boxShadow: 'var(--shadow)' };

function CategoryModal({ categories, onClose, onAdd, onRemove }: { categories: string[]; onClose: () => void; onAdd: (n: string) => void; onRemove: (n: string) => void }) {
  const [val, setVal] = useState('');
  const add = () => { const t = val.trim(); if (!t) return; onAdd(t); setVal(''); };
  return (
    <Overlay onClose={onClose}>
      <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>קטגוריות</div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
        {categories.map(c => (
          <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px', borderRadius: 999, background: 'var(--bg3)', border: '1px solid var(--line)', fontSize: 13.5, fontWeight: 600 }}>
            {c}<button onClick={() => onRemove(c)} className="vt-press" style={{ ...xBtn, width: 20, height: 20 }}><CloseIcon size={11} /></button>
          </span>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field autoFocus placeholder="קטגוריה חדשה" value={val} onChange={e => setVal(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') add(); }} style={{ flex: 1 }} />
        <button onClick={add} className="vt-press" style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--grad)', border: 'none', color: 'var(--onAcc)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flex: 'none' }}><PlusIcon size={18} /></button>
      </div>
      <button onClick={onClose} style={{ ...solidBtn, marginTop: 16 }}>סגור</button>
    </Overlay>
  );
}

function DomainModal({ onClose, onAdd }: { onClose: () => void; onAdd: (label: string, emoji: string) => void }) {
  const [label, setLabel] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  return (
    <Overlay onClose={onClose}>
      <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>תחום חיים חדש</div>
      <div style={{ display: 'flex', gap: 10 }}>
        <Field value={emoji} onChange={e => setEmoji(e.target.value)} style={{ width: 64, textAlign: 'center', flex: 'none' }} />
        <Field autoFocus placeholder="שם התחום" value={label} onChange={e => setLabel(e.target.value)} style={{ flex: 1 }} />
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <button onClick={onClose} style={ghostBtn}>ביטול</button>
        <button onClick={() => { if (label.trim()) onAdd(label.trim(), emoji.trim() || '🎯'); }} style={solidBtn}>הוסף</button>
      </div>
    </Overlay>
  );
}

function ShortcutModal({ onClose, onAdd }: { onClose: () => void; onAdd: (trigger: string, description: string, prompt: string) => void }) {
  const [trigger, setTrigger] = useState('');
  const [description, setDescription] = useState('');
  const [prompt, setPrompt] = useState('');
  return (
    <Overlay onClose={onClose}>
      <div style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>קיצור דרך קולי</div>
      <div style={{ color: 'var(--tx2)', fontSize: 13, fontWeight: 600, margin: '0 0 6px' }}>מילת הפעלה</div>
      <Field autoFocus placeholder="למשל: רשימה" value={trigger} onChange={e => setTrigger(e.target.value)} />
      <div style={{ color: 'var(--tx2)', fontSize: 13, fontWeight: 600, margin: '14px 0 6px' }}>שם הפעולה</div>
      <Field placeholder="קרא משימות פתוחות" value={description} onChange={e => setDescription(e.target.value)} />
      <div style={{ color: 'var(--tx2)', fontSize: 13, fontWeight: 600, margin: '14px 0 6px' }}>ההנחיה ל-JARVIS</div>
      <Field placeholder="מה JARVIS יעשה" value={prompt} onChange={e => setPrompt(e.target.value)} />
      <div style={{ display: 'flex', gap: 10, marginTop: 18 }}>
        <button onClick={onClose} style={ghostBtn}>ביטול</button>
        <button onClick={() => { if (trigger.trim()) onAdd(trigger.trim(), description.trim() || trigger.trim(), prompt.trim() || description.trim()); }} style={solidBtn}>הוסף</button>
      </div>
    </Overlay>
  );
}
