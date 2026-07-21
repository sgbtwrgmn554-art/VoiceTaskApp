import React, { useEffect, useRef, useState } from 'react';
import { ChatMessage } from '../types';
import { SparkleIcon, SendIcon } from './icons';

const SUGGESTIONS = ['מה יש לי היום?', 'תזכיר לי את הישיבות', 'מה כבר דחיתי?', 'סכם את השבוע'];

export default function Chat({
  messages, isLoading, onSend, onClear,
}: {
  messages: ChatMessage[];
  isLoading: boolean;
  onSend: (text: string) => void;
  onClear: () => void;
}) {
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const visible = messages.filter(m => !m.isLoading && (m.content || (m.attachments && m.attachments.length)));
  const empty = visible.length === 0 && !isLoading;

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    onSend(t);
    setDraft('');
  };

  return (
    <div data-screen-label="AI" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden',
      animation: 'vtFadeUp .45s cubic-bezier(.2,.8,.2,1)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '64px 20px 12px',
        borderBottom: '1px solid var(--line)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 18, fontWeight: 800 }}>
          <span style={{ width: 32, height: 32, borderRadius: 11, background: 'var(--grad)', color: 'var(--onAcc)',
            display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SparkleIcon size={16} /></span>
          שאל את ג׳רוויס
        </div>
        <button onClick={onClear} className="vt-press" style={{ background: 'none', border: 'none', color: 'var(--accB)',
          fontFamily: 'inherit', fontSize: 14.5, fontWeight: 600, cursor: 'pointer' }}>נקה</button>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="no-scrollbar" style={{ flex: 1, overflowY: 'auto', padding: '18px 20px',
        display: 'flex', flexDirection: 'column', gap: 10 }}>
        {empty && (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            gap: 14, animation: 'vtFadeIn .6s' }}>
            <span style={{ width: 74, height: 74, borderRadius: 26, background: 'var(--soft)', color: 'var(--accB)',
              display: 'flex', alignItems: 'center', justifyContent: 'center' }}><SparkleIcon size={32} /></span>
            <div style={{ color: 'var(--tx2)', fontSize: 16, fontWeight: 500 }}>שאל אותי על המשימות שלך</div>
          </div>
        )}
        {visible.map(m => {
          const me = m.role === 'user';
          return (
            <div key={m.id} style={{ display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start',
              animation: 'vtFadeUp .35s cubic-bezier(.2,.8,.2,1)' }}>
              <div style={me
                ? { maxWidth: '78%', background: 'var(--grad)', color: 'var(--onAcc)', borderRadius: '18px 18px 5px 18px',
                    padding: '11px 15px', fontSize: 14.5, lineHeight: 1.5, boxShadow: 'var(--shadow)', whiteSpace: 'pre-wrap' }
                : { maxWidth: '82%', background: 'var(--bg2)', border: '1px solid var(--line)', color: 'var(--tx)',
                    borderRadius: '18px 18px 18px 5px', padding: '11px 15px', fontSize: 14.5, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>
                {m.content}
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div style={{ display: 'flex' }}>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--line)', borderRadius: '12px 18px 18px 5px',
              padding: '13px 16px', display: 'flex', gap: 5 }}>
              {[0, 0.15, 0.3].map((d, i) => (
                <span key={i} style={{ width: 7, height: 7, borderRadius: 99, background: 'var(--accB)',
                  animation: `vtDotBlink 1.2s ${d}s infinite` }} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Composer */}
      <div style={{ padding: '0 20px 118px' }}>
        <div className="no-scrollbar" style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10 }}>
          {SUGGESTIONS.map(s => (
            <button key={s} onClick={() => send(s)} className="vt-press" style={{ flex: 'none', padding: '9px 15px', borderRadius: 999,
              background: 'var(--bg2)', border: '1px solid var(--line2)', color: 'var(--tx2)', fontFamily: 'inherit',
              fontSize: 13.5, fontWeight: 500, cursor: 'pointer' }}>{s}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(draft); }}
            placeholder="שאל שאלה..." style={{ flex: 1, height: 50, borderRadius: 999, background: 'var(--bg2)',
              border: '1px solid var(--line2)', color: 'var(--tx)', fontFamily: 'inherit', fontSize: 15, padding: '0 20px', outline: 'none' }} />
          <button onClick={() => send(draft)} className="vt-press" style={{ width: 50, height: 50, borderRadius: 999, background: 'var(--grad)',
            border: 'none', color: 'var(--onAcc)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', boxShadow: 'var(--shadow)', flex: 'none' }}><SendIcon size={20} /></button>
        </div>
      </div>
    </div>
  );
}
