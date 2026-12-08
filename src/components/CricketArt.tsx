import React from 'react';
import { Player, TeamCode } from '../types/auction';
import { FRANCHISE_MAP } from '../data/teams';

export const CricketAuctionLogo: React.FC<{ size?: number }> = ({ size = 44 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className="shrink-0 drop-shadow-[0_4px_12px_rgba(245,158,11,0.35)]"
  >
    <defs>
      <linearGradient id="shieldGrad" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">
        <stop stopColor="#F59E0B" />
        <stop offset="0.5" stopColor="#D97706" />
        <stop offset="1" stopColor="#065F46" />
      </linearGradient>
      <linearGradient id="ballGrad" x1="26" y1="22" x2="38" y2="34" gradientUnits="userSpaceOnUse">
        <stop stopColor="#EF4444" />
        <stop offset="1" stopColor="#991B1B" />
      </linearGradient>
    </defs>
    {/* Outer Crest Shield */}
    <path
      d="M32 4L54 13V30C54 44.5 44.4 55.2 32 60C19.6 55.2 10 44.5 10 30V13L32 4Z"
      fill="#071324"
      stroke="url(#shieldGrad)"
      strokeWidth="3"
    />
    {/* Crossed Cricket Bats */}
    <g stroke="#FCD34D" strokeWidth="2.4" strokeLinecap="round">
      <line x1="20" y1="45" x2="42" y2="21" />
      <line x1="44" y1="45" x2="22" y2="21" />
    </g>
    <rect
      x="17"
      y="34"
      width="6"
      height="13"
      rx="2"
      transform="rotate(42 17 34)"
      fill="#F59E0B"
    />
    <rect
      x="43"
      y="38"
      width="6"
      height="13"
      rx="2"
      transform="rotate(-42 43 38)"
      fill="#F59E0B"
    />
    {/* Stumps & Bails */}
    <g stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round">
      <line x1="28" y1="16" x2="28" y2="31" />
      <line x1="32" y1="16" x2="32" y2="31" />
      <line x1="36" y1="16" x2="36" y2="31" />
      <line x1="27" y1="15.5" x2="31.5" y2="15.5" stroke="#FBBF24" />
      <line x1="32.5" y1="15.5" x2="37" y2="15.5" stroke="#FBBF24" />
    </g>
    {/* Leather Cricket Ball */}
    <circle cx="32" cy="40" r="7" fill="url(#ballGrad)" stroke="#FCA5A5" strokeWidth="1" />
    <path
      d="M27.5 36C30.5 38.5 33.5 41.5 36.5 44"
      stroke="#FEF2F2"
      strokeWidth="1.2"
      strokeDasharray="1.8 1.4"
      strokeLinecap="round"
    />
  </svg>
);

export const CricketBallIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none">
    <circle cx="12" cy="12" r="9.5" fill="#DC2626" stroke="#FCA5A5" strokeWidth="1.2" />
    <path
      d="M6.5 7.5C9.5 10.5 14.5 13.5 17.5 16.5"
      stroke="#FEF2F2"
      strokeWidth="1.4"
      strokeDasharray="2 1.6"
      strokeLinecap="round"
    />
  </svg>
);

export const CricketFieldMini: React.FC = () => (
  <svg
    viewBox="0 0 360 120"
    className="w-full h-24 sm:h-28 rounded-xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/90 to-emerald-900/70 shadow-inner"
    preserveAspectRatio="xMidYMid slice"
  >
    <defs>
      <pattern id="mowStripes" width="24" height="120" patternUnits="userSpaceOnUse">
        <rect width="12" height="120" fill="rgba(16,185,129,0.08)" />
        <rect x="12" width="12" height="120" fill="rgba(6,78,59,0.14)" />
      </pattern>
    </defs>
    <rect width="360" height="120" fill="url(#mowStripes)" />
    {/* Boundary Oval */}
    <ellipse
      cx="180"
      cy="60"
      rx="160"
      ry="48"
      fill="none"
      stroke="rgba(255,255,255,0.45)"
      strokeWidth="1.6"
      strokeDasharray="5 4"
    />
    {/* 30-yard Circle */}
    <ellipse
      cx="180"
      cy="60"
      rx="92"
      ry="31"
      fill="none"
      stroke="rgba(255,255,255,0.28)"
      strokeWidth="1.2"
    />
    {/* Pitch */}
    <rect
      x="146"
      y="51"
      width="68"
      height="18"
      rx="2"
      fill="#C8A97E"
      fillOpacity="0.88"
      stroke="#FDE68A"
      strokeWidth="0.8"
    />
    {/* Creases */}
    <line x1="155" y1="51" x2="155" y2="69" stroke="#FFFFFF" strokeWidth="1" />
    <line x1="205" y1="51" x2="205" y2="69" stroke="#FFFFFF" strokeWidth="1" />
    {/* Floodlights */}
    <circle cx="24" cy="18" r="10" fill="rgba(251,191,36,0.25)" />
    <circle cx="336" cy="18" r="10" fill="rgba(251,191,36,0.25)" />
  </svg>
);

export const FranchiseEmblem: React.FC<{ code: TeamCode; size?: number }> = ({
  code,
  size = 20,
}) => {
  const f = FRANCHISE_MAP[code];
  const symbols: Record<TeamCode, string> = {
    CSK: '🦁',
    MI: '🔱',
    RCB: '👑',
    KKR: '⚔️',
    SRH: '🦅',
    RR: '💎',
    DC: '🐯',
    PBKS: '🛡️',
    LSG: '⚡',
    GT: '☄️',
  };
  return (
    <span
      className="inline-flex items-center justify-center rounded-full border shrink-0 shadow-sm"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(10, Math.round(size * 0.56)),
        backgroundColor: `${f.primaryColor}28`,
        borderColor: f.primaryColor,
      }}
    >
      {symbols[code]}
    </span>
  );
};

interface CricketFieldXIProps {
  players: Player[];
  captainId: number | null;
  impactSub: Player | null;
}

export const CricketFieldXI: React.FC<CricketFieldXIProps> = ({
  players,
  captainId,
  impactSub,
}) => {
  // Position players across realistic cricket field zones by role
  const coords = [
    { x: 50, y: 20 }, // WK / Keeper behind stumps
    { x: 50, y: 40 }, // Striker at crease
    { x: 50, y: 60 }, // Non-striker
    { x: 24, y: 34 }, // Point / Cover
    { x: 76, y: 34 }, // Square leg / Mid-wicket
    { x: 20, y: 58 }, // Extra cover
    { x: 80, y: 58 }, // Mid-on
    { x: 30, y: 80 }, // Long-off
    { x: 70, y: 80 }, // Long-on
    { x: 16, y: 18 }, // Third man
    { x: 84, y: 18 }, // Fine leg
  ];

  const sorted = [...players].sort((a, b) => {
    const order = { WICKETKEEPER: 0, BATTER: 1, 'ALL-ROUNDER': 2, BOWLER: 3 };
    return order[a.role] - order[b.role];
  });

  return (
    <div className="relative w-full aspect-[4/3] rounded-2xl border-2 border-emerald-500/45 overflow-hidden bg-gradient-to-b from-emerald-950 via-emerald-900/90 to-emerald-950 shadow-2xl">
      {/* Lush Stadium Mowing Pattern & Markings */}
      <svg
        viewBox="0 0 400 300"
        className="absolute inset-0 w-full h-full pointer-events-none"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="fieldMow" width="40" height="300" patternUnits="userSpaceOnUse">
            <rect width="20" height="300" fill="rgba(16,185,129,0.09)" />
            <rect x="20" width="20" height="300" fill="rgba(6,78,59,0.16)" />
          </pattern>
        </defs>
        <rect width="400" height="300" fill="url(#fieldMow)" />
        {/* Boundary Rope */}
        <ellipse
          cx="200"
          cy="150"
          rx="184"
          ry="134"
          fill="none"
          stroke="rgba(251,191,36,0.55)"
          strokeWidth="2.5"
          strokeDasharray="8 5"
        />
        {/* 30-yard Inner Circle */}
        <ellipse
          cx="200"
          cy="150"
          rx="105"
          ry="82"
          fill="none"
          stroke="rgba(255,255,255,0.3)"
          strokeWidth="1.5"
        />
        {/* Central Cricket Pitch */}
        <rect
          x="184"
          y="96"
          width="32"
          height="108"
          rx="4"
          fill="#D4B483"
          fillOpacity="0.88"
          stroke="#FEF3C7"
          strokeWidth="1"
        />
        <line x1="178" y1="112" x2="222" y2="112" stroke="#FFFFFF" strokeWidth="1.4" />
        <line x1="178" y1="188" x2="222" y2="188" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>

      {/* Positioned Player Pins */}
      {sorted.map((p, idx) => {
        const pos = coords[idx] || { x: 50, y: 50 };
        const isCapt = p.id === captainId;
        const shortName = p.name.split(' ').slice(-1)[0];
        return (
          <div
            key={p.id}
            style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10"
          >
            <div
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shadow-lg border whitespace-nowrap ${
                isCapt
                  ? 'bg-amber-400 text-slate-950 border-amber-200'
                  : 'bg-slate-950/90 text-white border-emerald-400/70'
              }`}
            >
              {shortName}
              {isCapt ? ' (C)' : ''}
              {p.role === 'WICKETKEEPER' ? ' (WK)' : ''}
            </div>
            <span className="text-[9px] text-emerald-200/90 font-mono bg-slate-950/70 px-1 rounded mt-0.5">
              {p.role === 'ALL-ROUNDER' ? 'AR' : p.role.slice(0, 3)}
            </span>
          </div>
        );
      })}

      {impactSub && (
        <div className="absolute bottom-2 right-2 z-10 px-2.5 py-1 rounded-lg bg-violet-950/90 border border-violet-400/60 text-[10px] text-violet-200 font-semibold">
          Impact: {impactSub.name}
        </div>
      )}
    </div>
  );
};
