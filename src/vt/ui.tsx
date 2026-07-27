import React from 'react';

/** Scrollable screen container with the design's entrance animation + padding. */
export function Screen({ label, children, pad = '64px 20px 120px' }: {
  label: string; children: React.ReactNode; pad?: string;
}) {
  return (
    <div
      data-screen-label={label}
      className="no-scrollbar"
      style={{ flex: 1, overflowY: 'auto', padding: pad, animation: 'vtFadeUp .45s cubic-bezier(.16,1,.3,1)' }}
    >
      {children}
    </div>
  );
}

/** Section header with the small accent bar (used across Profile). */
export function SectionTitle({ children, delay }: { children: React.ReactNode; delay?: number }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, margin: '24px 0 12px',
      fontSize: 18, fontWeight: 800,
      animation: delay != null ? `vtFadeUp .5s ${delay}s cubic-bezier(.2,.8,.2,1) backwards` : undefined,
    }}>
      <span style={{ width: 4, height: 18, borderRadius: 99, background: 'var(--accB)' }} />
      {children}
    </div>
  );
}

/** iOS-style toggle switch (RTL: knob rests on the right, slides left when on). */
export function Toggle({ on, onClick }: { on: boolean; onClick: () => void }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: 46, height: 27, borderRadius: 999, padding: 3, boxSizing: 'border-box',
        cursor: 'pointer', transition: 'background .25s cubic-bezier(.16,1,.3,1),border .25s cubic-bezier(.16,1,.3,1)', display: 'flex',
        background: on ? 'var(--acc)' : 'var(--bg3)',
        border: '1px solid ' + (on ? 'transparent' : 'var(--line2)'),
      }}
    >
      <span style={{
        width: 19, height: 19, borderRadius: 99, background: '#fff',
        transition: 'transform .25s cubic-bezier(.16,1,.3,1)', transform: on ? 'translateX(-21px)' : 'none',
      }} />
    </div>
  );
}

/** Pill segmented control. */
export function Segmented<T extends string>({ value, options, onPick, small }: {
  value: T; options: { key: T; label: string }[]; onPick: (k: T) => void; small?: boolean;
}) {
  return (
    <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap' }}>
      {options.map(o => {
        const active = value === o.key;
        return (
          <button
            key={o.key}
            onClick={() => onPick(o.key)}
            className="vt-press"
            style={{
              padding: small ? '7px 14px' : '8px 16px', borderRadius: 999, cursor: 'pointer',
              fontFamily: 'inherit', fontSize: 13, fontWeight: 600, transition: 'all .2s',
              background: active ? 'var(--grad)' : 'var(--bg3)',
              color: active ? 'var(--onAcc)' : 'var(--tx2)',
              border: active ? '1px solid transparent' : '1px solid var(--line)',
              boxShadow: active ? 'var(--shadow)' : 'none',
            }}
          >{o.label}</button>
        );
      })}
    </div>
  );
}

export function Divider() {
  return <div style={{ height: 1, background: 'var(--line)', margin: '16px 0' }} />;
}

/** Full-screen dark scrim + centered/anchored sheet used by the design's overlays. */
export function Overlay({ onClose, children, align = 'center' }: {
  onClose: () => void; children: React.ReactNode; align?: 'center' | 'bottom';
}) {
  return (
    <div style={{ position: 'absolute', inset: 0, zIndex: 40, display: 'flex',
      alignItems: align === 'center' ? 'center' : 'flex-end', justifyContent: 'center' }}>
      <div onClick={onClose} style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,.55)', animation: 'vtFadeIn .2s' }} />
      <div style={{
        position: 'relative', zIndex: 1, width: 'calc(100% - 32px)', maxWidth: 420,
        maxHeight: '82%', overflowY: 'auto', background: 'var(--bg2)', border: '1px solid var(--line)',
        borderRadius: 20, padding: 20, marginBottom: align === 'bottom' ? 24 : 0,
        animation: 'vtFadeUp .28s cubic-bezier(.2,.8,.2,1)',
      }} className="no-scrollbar">
        {children}
      </div>
    </div>
  );
}

/** Primary accent button (the design's big red CTA). */
export function PrimaryButton({ onClick, children, icon }: {
  onClick: () => void; children: React.ReactNode; icon?: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className="vt-press vt-cta-glow"
      style={{
        width: '100%', height: 54, borderRadius: 12, background: 'var(--grad)', border: 'none',
        color: 'var(--onAcc)', fontFamily: 'inherit', fontSize: 17, fontWeight: 700,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
        cursor: 'pointer', boxShadow: 'var(--shadow)',
      }}
    >{icon && <span className="vt-cta-icon">{icon}</span>}{children}</button>
  );
}

/** Text input styled like the design's fields. */
export function Field(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={{
        width: '100%', boxSizing: 'border-box', height: 48, borderRadius: 12,
        background: 'var(--bg3)', border: '1px solid var(--line2)', color: 'var(--tx)',
        fontFamily: 'inherit', fontSize: 15, padding: '0 16px', outline: 'none', ...props.style,
      }}
    />
  );
}
