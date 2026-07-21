import React, { useState } from 'react';
import { Goal, LifeDomain, LifeDomainId } from '../types';
import { Overlay, Field } from './ui';
import { PlusIcon, CloseIcon, CheckIcon, SparkleIcon } from './icons';

export default function Goals({
  goals, domains, generatingFor,
  onCreateGoal, onToggleMilestone, onGenerateMilestones, onDeleteGoal,
}: {
  goals: Goal[];
  domains: LifeDomain[];
  generatingFor: string | null;
  onCreateGoal: (title: string, domainId: LifeDomainId, description?: string, deadline?: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onGenerateMilestones: (goalId: string) => void;
  onDeleteGoal: (id: string) => void;
}) {
  const [openDomain, setOpenDomain] = useState<LifeDomain | null>(null);

  const domainGoals = (id: string) => goals.filter(g => g.domainId === id);
  const progressOf = (id: string) => {
    const gs = domainGoals(id);
    if (gs.length === 0) return 0;
    const ms = gs.flatMap(g => g.milestones);
    if (ms.length > 0) return ms.filter(m => m.completed).length / ms.length;
    return gs.filter(g => g.status === 'completed').length / gs.length;
  };

  return (
    <>
      <h1 style={{ margin: '8px 0 4px', fontSize: 28, fontWeight: 800 }}>היעדים שלי</h1>
      <div style={{ color: 'var(--tx2)', fontSize: 14.5 }}>בחר תחום חיים</div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 20 }}>
        {domains.map((d, i) => {
          const active = domainGoals(d.id).filter(g => g.status !== 'completed').length;
          const pct = Math.round(progressOf(d.id) * 100);
          return (
            <button key={d.id} onClick={() => setOpenDomain(d)} className="vt-press" style={{ textAlign: 'right',
              background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: 14, padding: '18px 16px',
              cursor: 'pointer', fontFamily: 'inherit', color: 'inherit',
              animation: `vtFadeUp .5s ${0.05 * i}s cubic-bezier(.2,.8,.2,1) backwards` }}>
              <span style={{ width: 46, height: 46, borderRadius: 12, background: 'var(--soft)', color: 'var(--accB)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{d.emoji}</span>
              <div style={{ fontSize: 16.5, fontWeight: 700, marginTop: 12 }}>{d.label}</div>
              <div style={{ color: 'var(--tx3)', fontSize: 12.5, marginTop: 2 }}>
                {active > 0 ? `${active} יעדים פעילים` : 'הוסף יעד'}
              </div>
              <div style={{ height: 4, borderRadius: 99, background: 'var(--soft)', marginTop: 12, overflow: 'hidden' }}>
                {pct > 0 && <div style={{ width: pct + '%', height: '100%', borderRadius: 99, background: 'var(--accB)',
                  transformOrigin: 'right', animation: 'vtBarUp .8s .3s cubic-bezier(.2,.8,.2,1) backwards' }} />}
              </div>
            </button>
          );
        })}
      </div>

      {openDomain && (
        <DomainDetail domain={openDomain} goals={domainGoals(openDomain.id)} generatingFor={generatingFor}
          onClose={() => setOpenDomain(null)}
          onCreateGoal={(title) => onCreateGoal(title, openDomain.id)}
          onToggleMilestone={onToggleMilestone} onGenerateMilestones={onGenerateMilestones} onDeleteGoal={onDeleteGoal} />
      )}
    </>
  );
}

function DomainDetail({
  domain, goals, generatingFor, onClose, onCreateGoal, onToggleMilestone, onGenerateMilestones, onDeleteGoal,
}: {
  domain: LifeDomain;
  goals: Goal[];
  generatingFor: string | null;
  onClose: () => void;
  onCreateGoal: (title: string) => void;
  onToggleMilestone: (goalId: string, milestoneId: string) => void;
  onGenerateMilestones: (goalId: string) => void;
  onDeleteGoal: (id: string) => void;
}) {
  const [title, setTitle] = useState('');
  const submit = () => { const t = title.trim(); if (!t) return; onCreateGoal(t); setTitle(''); };

  return (
    <Overlay onClose={onClose}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <span style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--soft)', color: 'var(--accB)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{domain.emoji}</span>
        <div style={{ flex: 1, fontSize: 20, fontWeight: 800 }}>{domain.label}</div>
        <button onClick={onClose} className="vt-press" style={iconBtn}><CloseIcon size={16} /></button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {goals.length === 0 && <div style={{ padding: '10px 0', color: 'var(--tx3)', fontSize: 14 }}>אין יעדים בתחום זה עדיין</div>}
        {goals.map(g => {
          const gen = generatingFor === g.id;
          return (
            <div key={g.id} style={{ background: 'var(--bg3)', border: '1px solid var(--line)', borderRadius: 14, padding: '14px 16px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ fontSize: 15.5, fontWeight: 700 }}>{g.title}</div>
                <button onClick={() => onDeleteGoal(g.id)} className="vt-press" style={{ ...iconBtn, width: 26, height: 26, color: 'var(--tx3)' }}><CloseIcon size={13} /></button>
              </div>
              {g.milestones.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                  {g.milestones.map(m => (
                    <div key={m.id} onClick={() => onToggleMilestone(g.id, m.id)} className="vt-press"
                      style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                      <span style={{ width: 20, height: 20, borderRadius: 999, flex: 'none', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', color: 'var(--onAcc)', background: m.completed ? 'var(--grad)' : 'transparent',
                        border: m.completed ? '1px solid transparent' : '1.5px solid var(--line2)' }}>
                        {m.completed && <CheckIcon size={11} />}
                      </span>
                      <span style={{ fontSize: 13.5, color: m.completed ? 'var(--tx3)' : 'var(--tx)',
                        textDecoration: m.completed ? 'line-through' : 'none' }}>{m.title}</span>
                    </div>
                  ))}
                </div>
              )}
              <button onClick={() => onGenerateMilestones(g.id)} disabled={gen} className="vt-press"
                style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 999,
                  background: 'var(--soft)', border: '1px solid var(--line2)', color: 'var(--accB)', fontFamily: 'inherit',
                  fontSize: 12.5, fontWeight: 700, cursor: gen ? 'default' : 'pointer', opacity: gen ? 0.6 : 1 }}>
                <SparkleIcon size={13} />{gen ? 'יוצר צעדים…' : 'צור צעדים עם AI'}
              </button>
            </div>
          );
        })}
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
        <Field autoFocus placeholder="יעד חדש בתחום זה" value={title} onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submit(); }} style={{ flex: 1 }} />
        <button onClick={submit} className="vt-press" style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--grad)',
          border: 'none', color: 'var(--onAcc)', display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', flex: 'none', boxShadow: 'var(--shadow)' }}><PlusIcon size={18} /></button>
      </div>
    </Overlay>
  );
}

const iconBtn: React.CSSProperties = {
  width: 32, height: 32, borderRadius: 99, background: 'none', border: 'none', color: 'var(--tx2)',
  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
};
