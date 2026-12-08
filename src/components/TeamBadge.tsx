import React from 'react';
import { FRANCHISE_MAP } from '../data/teams';
import { PlayerRole, TeamCode } from '../types/auction';
import { FranchiseEmblem } from './CricketArt';

export const TeamBadge: React.FC<{
  code: TeamCode;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showName?: boolean;
}> = ({ code, size = 'sm', showName = false }) => {
  const team = FRANCHISE_MAP[code];
  const sizeClasses = {
    xs: 'px-1.5 py-0.5 text-[10px]',
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-3 py-1 text-sm',
    lg: 'px-4 py-1.5 text-base',
  }[size];

  return (
    <span className="inline-flex items-center gap-2">
      <span
        className={`inline-flex items-center gap-1.5 justify-center rounded-md font-display font-bold tracking-wider uppercase shadow-sm border ${sizeClasses}`}
        style={{
          backgroundColor: `${team.primaryColor}24`,
          borderColor: `${team.primaryColor}88`,
          color: team.primaryColor === '#004BA0' ? '#60A5FA' : team.primaryColor,
        }}
      >
        <FranchiseEmblem code={code} size={size === 'xs' ? 14 : size === 'sm' ? 16 : 20} />
        {team.code}
      </span>
      {showName && <span className="font-semibold text-slate-100">{team.name}</span>}
    </span>
  );
};

export const RoleBadge: React.FC<{ role: PlayerRole }> = ({ role }) => {
  const styles: Record<PlayerRole, string> = {
    BATTER: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
    BOWLER: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
    'ALL-ROUNDER': 'bg-amber-500/15 text-amber-300 border-amber-500/35',
    WICKETKEEPER: 'bg-violet-500/15 text-violet-300 border-violet-500/35',
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold tracking-wide border ${styles[role]}`}
    >
      {role}
    </span>
  );
};
