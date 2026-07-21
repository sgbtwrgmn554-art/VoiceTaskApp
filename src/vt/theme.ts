import React from 'react';
import { ThemeMode } from '../types';

// Accent for the red/black design.
export const ACCENT = '#A32638';

export interface VTPalette {
  bg: string; bg2: string; bg3: string;
  line: string; line2: string;
  tx: string; tx2: string; tx3: string;
  onAcc: string; nav: string; shadow: string;
  acc: string; accB: string; soft: string; soft2: string; grad: string;
}

export function palette(mode: ThemeMode, accent: string = ACCENT): VTPalette {
  const dark = mode === 'dark';
  const base = dark
    ? {
        bg: '#0A0608', bg2: '#160D11', bg3: '#211318',
        line: 'rgba(255,190,205,0.09)', line2: 'rgba(255,190,205,0.16)',
        tx: '#F6ECEE', tx2: '#C1A4AB', tx3: '#83686F',
        onAcc: '#FFF5F6', nav: 'rgba(12,6,9,0.9)', shadow: 'none',
      }
    : {
        bg: '#FAF5F5', bg2: '#FFFFFF', bg3: '#F3E7E9',
        line: 'rgba(120,25,40,0.1)', line2: 'rgba(120,25,40,0.18)',
        tx: '#2B151B', tx2: '#7A5C63', tx3: '#A88E94',
        onAcc: '#FFFFFF', nav: 'rgba(255,251,251,0.92)', shadow: '0 1px 3px rgba(40,10,15,0.1)',
      };
  return {
    ...base,
    acc: accent,
    accB: dark ? `color-mix(in oklab, ${accent} 72%, white)` : accent,
    soft: `color-mix(in srgb, ${accent} ${dark ? 14 : 8}%, transparent)`,
    soft2: `color-mix(in srgb, ${accent} ${dark ? 26 : 16}%, transparent)`,
    grad: accent,
  };
}

// CSS custom-property object to apply on the root wrapper.
export function themeVars(mode: ThemeMode, accent: string = ACCENT): React.CSSProperties {
  const p = palette(mode, accent);
  return {
    '--bg': p.bg, '--bg2': p.bg2, '--bg3': p.bg3,
    '--line': p.line, '--line2': p.line2,
    '--tx': p.tx, '--tx2': p.tx2, '--tx3': p.tx3,
    '--onAcc': p.onAcc, '--nav': p.nav, '--shadow': p.shadow,
    '--acc': p.acc, '--accB': p.accB, '--soft': p.soft, '--soft2': p.soft2, '--grad': p.grad,
    colorScheme: mode,
  } as React.CSSProperties;
}

// Hebrew day-of-week short labels, Sunday-first (matches design).
export const DOW_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
export const MONTHS_HE = [
  'ינואר', 'פברואר', 'מרץ', 'אפריל', 'מאי', 'יוני',
  'יולי', 'אוגוסט', 'ספטמבר', 'אוקטובר', 'נובמבר', 'דצמבר',
];
export const DOW_FULL_HE = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function greetingFor(hour: number): string {
  return hour < 5 ? 'לילה טוב' : hour < 12 ? 'בוקר טוב' : hour < 18 ? 'צהריים טובים' : 'ערב טוב';
}
