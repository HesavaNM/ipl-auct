import React, { useMemo } from 'react';
import { Trophy, Flame } from 'lucide-react';
import {
  Player,
  RoomConfig,
  SoldRecord,
  TeamCode,
  TeamState,
} from '../types/auction';
import { FRANCHISES } from '../data/teams';
import { formatPrice, getCountryFlag, getOverseasCount } from '../utils/auctionEngine';
import { RoleBadge, TeamBadge } from './TeamBadge';

interface LeaderboardViewProps {
  config: RoomConfig;
  myTeamCode: TeamCode | null;
  teams: Record<TeamCode, TeamState>;
  playersMap: Map<number, Player>;
  soldRecords: Record<number, SoldRecord>;
  onInspectTeam: (code: TeamCode) => void;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  config,
  myTeamCode,
  teams,
  playersMap,
  soldRecords,
  onInspectTeam,
}) => {
  const topBuys = useMemo(() => {
    return Object.values(soldRecords)
      .sort((a, b) => b.soldPriceLakh - a.soldPriceLakh)
      .slice(0, 12);
  }, [soldRecords]);

  return (
    <div className="space-y-6">
      {/* Top Expensive Buys */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-xl font-display font-bold uppercase tracking-wide text-white flex items-center gap-2">
          <Flame className="w-5 h-5 text-amber-400" />
          Top Auction Signings
        </h2>

        {topBuys.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">
            No players sold yet. Place bids on the Auction Podium to build the leaderboard!
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {topBuys.map((rec, i) => {
              const p = playersMap.get(rec.playerId);
              if (!p) return null;
              return (
                <div
                  key={rec.playerId}
                  className="bg-slate-950/65 border border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 rounded-lg bg-amber-500/15 border border-amber-500/35 text-amber-300 font-display font-bold text-xs flex items-center justify-center shrink-0">
                      #{i + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-100 truncate">
                        {getCountryFlag(p.country)} {p.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <TeamBadge code={rec.teamCode} size="xs" />
                        <RoleBadge role={p.role} />
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-base font-display font-bold text-amber-400 tabular-nums">
                      {formatPrice(rec.soldPriceLakh)}
                    </div>
                    <div className="text-[10px] text-slate-500 tabular-nums">
                      Base {formatPrice(p.basePriceLakh)}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* All 10 Franchises Standings */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-xl font-display font-bold uppercase tracking-wide text-white flex items-center gap-2">
          <Trophy className="w-5 h-5 text-sky-400" />
          Franchise Purse & Roster Standings
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="py-2.5 px-3">Franchise</th>
                <th className="py-2.5 px-3 text-right">Squad</th>
                <th className="py-2.5 px-3">Eligibility</th>
                <th className="py-2.5 px-3 text-right">Overseas</th>
                <th className="py-2.5 px-3 text-right">Total Spent</th>
                <th className="py-2.5 px-3 text-right">Purse Left</th>
                <th className="py-2.5 px-3">Most Expensive Buy</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {FRANCHISES.map((f) => {
                const ts = teams[f.code];
                const spent = config.initialPurseLakh - ts.purseRemainingLakh;
                const os = getOverseasCount(ts.squadIds, playersMap);
                const topPlayerRec = ts.squadIds
                  .map((id) => soldRecords[id])
                  .filter(Boolean)
                  .sort((a, b) => b.soldPriceLakh - a.soldPriceLakh)[0];
                const topPlayer = topPlayerRec
                  ? playersMap.get(topPlayerRec.playerId)
                  : null;

                return (
                  <tr
                    key={f.code}
                    onClick={() => onInspectTeam(f.code)}
                    className="hover:bg-slate-800/45 cursor-pointer transition"
                  >
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <TeamBadge code={f.code} size="sm" showName />
                        {f.code === myTeamCode && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-bold">
                            YOU
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-200 font-semibold">
                      {ts.squadIds.length} / {config.maxSquadSize}
                    </td>
                    <td className="py-3 px-3">
                      {ts.squadIds.length >= config.minSquadSize ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/35">
                          Eligible ✓
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-500/15 text-rose-300 border border-rose-500/35">
                          Ineligible (&lt;{config.minSquadSize})
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-slate-300">
                      {os} / {config.maxOverseas}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-amber-300 font-semibold">
                      {formatPrice(spent)}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums text-emerald-400 font-bold">
                      {formatPrice(ts.purseRemainingLakh)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-300">
                      {topPlayer && topPlayerRec ? (
                        <span>
                          {topPlayer.name}{' '}
                          <strong className="text-amber-300">
                            ({formatPrice(topPlayerRec.soldPriceLakh)})
                          </strong>
                        </span>
                      ) : (
                        <span className="text-slate-500">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
