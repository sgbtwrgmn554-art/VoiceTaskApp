import React from 'react';

function Svg({ size = 20, sw = 1.7, children, style }: {
  size?: number; sw?: number; children: React.ReactNode; style?: React.CSSProperties;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={style}>
      {children}
    </svg>
  );
}

export const MicIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}>
    <rect x="9" y="3.5" width="6" height="10.5" rx="3" />
    <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0" />
    <path d="M12 18v2.5" />
  </Svg>
);

export const SearchIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4-4" /></Svg>
);

export const SparkleIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.7}>
    <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
    <path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" />
  </Svg>
);

export const PlusIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={2.2}><path d="M12 5v14M5 12h14" /></Svg>
);

export const ClockIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={2}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);

export const CheckIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={3}><path d="M4.5 12.5l5 5L19.5 7" /></Svg>
);

export const FlameIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.7}>
    <path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2.1 1-3.8 2.4-5.2C10.6 5.6 12 3 12 3z" />
    <path d="M12 12.5c-.9.9-1.4 1.8-1.4 2.7a1.4 1.4 0 0 0 2.8 0c0-.9-.5-1.8-1.4-2.7z" />
  </Svg>
);

export const FlameMini = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}><path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2.1 1-3.8 2.4-5.2C10.6 5.6 12 3 12 3z" /></Svg>
);

export const ReflectIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.7}>
    <path d="M12 20.5c4.7 0 8.5-3.6 8.5-8S16.7 4.5 12 4.5 3.5 8.1 3.5 12.5c0 1.9.7 3.6 1.9 5L4.5 21z" />
    <path d="M8.5 10.5h7M8.5 14h4.5" />
  </Svg>
);

export const SendIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8} style={{ transform: 'scaleX(-1)' }}>
    <path d="M4 12l16.5-7.5L15 21l-3-6.5z" /><path d="M12 14.5L20.5 4.5" />
  </Svg>
);

export const EditIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}><path d="M4 20l1-4L16.5 4.5a2.12 2.12 0 0 1 3 3L8 19z" /></Svg>
);

export const CloseIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={2}><path d="M6 6l12 12M18 6L6 18" /></Svg>
);

export const ChevronDown = ({ size, style }: { size?: number; style?: React.CSSProperties }) => (
  <Svg size={size} sw={2} style={style}><path d="M6 9.5l6 6 6-6" /></Svg>
);
export const ChevronLeft = ({ size }: { size?: number }) => (
  <Svg size={size} sw={2}><path d="M14.5 5.5L8 12l6.5 6.5" /></Svg>
);
export const ChevronRight = ({ size }: { size?: number }) => (
  <Svg size={size} sw={2}><path d="M9.5 5.5L16 12l-6.5 6.5" /></Svg>
);

export const MoonIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}><path d="M20 13.5A8 8 0 1 1 10.5 4a6.3 6.3 0 0 0 9.5 9.5z" /></Svg>
);
export const SunIcon = ({ size }: { size?: number }) => (
  <Svg size={size} sw={1.8}><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3L7 7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7" /></Svg>
);

// ── Bottom nav icons ──────────────────────────────────────────────────────────
export const NavProfile = ({ size }: { size?: number }) => (
  <Svg size={size}><circle cx="12" cy="8" r="3.6" /><path d="M5 20c1.2-3.3 3.9-4.8 7-4.8s5.8 1.5 7 4.8" /></Svg>
);
export const NavHabits = ({ size }: { size?: number }) => (
  <Svg size={size}><circle cx="12" cy="13" r="7.5" /><path d="M12 9.5V13l2.5 1.7" /><path d="M9.5 3h5" /></Svg>
);
export const NavHome = ({ size }: { size?: number }) => (
  <Svg size={size}><path d="M3.5 10.5L12 3.5l8.5 7" /><path d="M5.5 9v11.5h13V9" /></Svg>
);
export const NavCal = ({ size }: { size?: number }) => (
  <Svg size={size}><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" /><path d="M3.5 9.5h17M8 3v3.5M16 3v3.5" /></Svg>
);
export const NavGoals = ({ size }: { size?: number }) => (
  <Svg size={size}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.8" /><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" /></Svg>
);
export const NavAI = ({ size }: { size?: number }) => (
  <Svg size={size}><path d="M20.5 12.3c0 4.3-3.8 7.7-8.5 7.7-1 0-2-.15-2.9-.45L4 20.8l1.3-3.4A7.4 7.4 0 0 1 3.5 12.3c0-4.3 3.8-7.7 8.5-7.7s8.5 3.4 8.5 7.7z" /></Svg>
);
