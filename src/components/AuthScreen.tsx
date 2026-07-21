import React, { useState } from 'react';
import { MicIcon } from '../vt/icons';

interface Props {
  onAuth: (email: string, password: string, isRegister: boolean) => Promise<void>;
}

export default function AuthScreen({ onAuth }: Props) {
  const [isRegister, setIsRegister] = useState(true);
  const [email, setEmail]           = useState('');
  const [password, setPassword]     = useState('');
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');

  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) { setError('יש למלא אימייל וסיסמה'); return; }
    setError(''); setLoading(true);
    try { await onAuth(email.trim(), password, isRegister); }
    catch (e: any) { setError(e.message || 'שגיאה, נסה שוב'); }
    finally { setLoading(false); }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', height: 52, borderRadius: 14,
    background: 'var(--bg3)', border: '1px solid var(--line2)', color: 'var(--tx)',
    fontFamily: "'Heebo', sans-serif", fontSize: 15, padding: '0 18px', outline: 'none', textAlign: 'center',
  };

  return (
    <div className="vt-root" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%',
      padding: '0 24px', direction: 'rtl', fontFamily: "'Heebo', sans-serif", background: 'var(--bg)' }}>
      <div style={{ width: '100%', maxWidth: 380, background: 'var(--bg2)', border: '1px solid var(--line)',
        borderRadius: 28, padding: '36px 28px', animation: 'vtFadeUp .5s cubic-bezier(.2,.8,.2,1)' }}>
        {/* Logo */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 30 }}>
          <span style={{ width: 68, height: 68, borderRadius: 22, background: 'var(--grad)', color: 'var(--onAcc)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow)', marginBottom: 14 }}>
            <MicIcon size={32} />
          </span>
          <h1 style={{ margin: 0, fontSize: 26, fontWeight: 800, letterSpacing: '-.5px', color: 'var(--tx)' }}>VoiceTask</h1>
          <p style={{ margin: '6px 0 0', color: 'var(--tx3)', fontSize: 14 }}>ניהול משימות חכם בעברית</p>
        </div>

        {error && (
          <div style={{ borderRadius: 14, padding: '11px 14px', fontSize: 13.5, textAlign: 'center', marginBottom: 14,
            background: 'var(--soft)', border: '1px solid var(--line2)', color: 'var(--accB)', animation: 'vtFadeUp .3s' }}>
            {error}
          </div>
        )}

        <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="אימייל" dir="ltr"
          style={{ ...inputStyle, marginBottom: 12 }} />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()} placeholder="סיסמה" dir="ltr"
          style={{ ...inputStyle, marginBottom: 20 }} />

        <button onClick={handleSubmit} disabled={loading} className="vt-press"
          style={{ width: '100%', height: 54, borderRadius: 14, border: 'none', cursor: 'pointer',
            background: 'var(--grad)', color: 'var(--onAcc)', fontFamily: 'inherit', fontSize: 16, fontWeight: 700,
            boxShadow: 'var(--shadow)', opacity: loading ? 0.5 : 1 }}>
          {loading ? '...' : isRegister ? 'הירשם' : 'התחבר'}
        </button>

        <button onClick={() => { setIsRegister(!isRegister); setError(''); }}
          style={{ width: '100%', textAlign: 'center', marginTop: 16, background: 'none', border: 'none',
            color: 'var(--accB)', fontFamily: 'inherit', fontSize: 14, cursor: 'pointer' }}>
          {isRegister ? 'יש חשבון? התחבר' : 'אין חשבון? הירשם'}
        </button>
      </div>
    </div>
  );
}
