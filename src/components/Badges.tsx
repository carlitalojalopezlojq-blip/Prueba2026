import React from 'react';

export function roleOf(p?: { founder53?: boolean; badge57?: 'F' | 'V' | null; badge?: 'F' | 'V' | null } | null): 'F' | 'V' | null {
  if (!p) return null;
  if (p.founder53 === true || p.badge57 === 'F' || p.badge === 'F') return 'F';
  if (p.badge57 === 'V' || p.badge === 'V') return 'V';
  return null;
}

export const BadgeIcon: React.FC<{ role?: 'F' | 'V' | null }> = ({ role }) => {
  if (role !== 'F' && role !== 'V') return null;
  const label = role === 'F' ? 'Fundador supremo' : 'Verificado por el fundador';
  return (
    <span
      className={role === 'F' ? 'badgeF57' : 'badgeV57'}
      role="img"
      aria-label={label}
      title={label}
    >
      {role === 'V' ? 'V' : null}
    </span>
  );
};

export const NameLine: React.FC<{
  name?: string | null;
  role?: 'F' | 'V' | null;
  prefix?: React.ReactNode;
  suffix?: React.ReactNode;
}> = ({ name, role, prefix, suffix }) => (
  <>
    {prefix}
    <span className={role === 'F' ? 'nameF81' : undefined}>{String(name ?? 'Jugador')}</span>
    {(role === 'F' || role === 'V') && (
      <>
        {' '}
        <BadgeIcon role={role} />
      </>
    )}
    {suffix}
  </>
);

const ICON_PATHS: Record<string, string> = {
  home: 'M3 11L12 3l9 8v10H3z M9 21v-8h6v8',
  user: 'M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8 M4 21v-2c0-7 16-7 16 0v2',
  collection: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  shop: 'M3 7h18l-2 14H5z M8 7V4h8v3',
  social: 'M8 10a3 3 0 1 0 0-6a3 3 0 0 0 0 6 M2 20v-3c0-5 12-5 12 0v3 M16 4a3 3 0 0 1 0 6 M17 13c4 0 5 2 5 6',
  trophy: 'M7 3h10v8a5 5 0 0 1-10 0z M7 5H3v3q0 5 5 5 M17 5h4v3q0 5-5 5 M12 16v5 M7 21h10',
  settings: 'M12 3v3 M12 18v3 M3 12h3 M18 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M12 7a5 5 0 1 0 0 10a5 5 0 0 0 0-10',
  play: 'M7 4l14 8-14 8z',
  back: 'M15 4l-8 8 8 8 M7 12h14',
  dna: 'M5 3c0 9 14 9 14 18 M19 3c0 9-14 9-14 18 M7 6h10 M8 18h8',
  crown: 'M3 5l5 5 4-7 4 7 5-5-2 14H5z',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
};

export const PremiumIcon: React.FC<{ name: string }> = ({ name }) => (
  <svg viewBox="0 0 24 24" className="premiumIcon51" aria-hidden="true">
    <path d={ICON_PATHS[name] || ICON_PATHS.collection} />
  </svg>
);
