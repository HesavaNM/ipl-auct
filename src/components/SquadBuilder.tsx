import React, { useMemo } from 'react';
import {
  Users,
  Crown,
  Download,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import {
  Player,
  PlayerRole,
  RoomConfig,
  SoldRecord,
  TeamCode,
  TeamState,
} from '../types/auction';
import { FRANCHISES, FRANCHISE_MAP } from '../data/teams';
import { formatPrice, getCountryFlag, getOverseasCount } from '../utils/auctionEngine';
import { RoleBadge } from './TeamBadge';
import { CricketFieldXI, FranchiseEmblem } from './CricketArt';

interface SquadBuilderProps {
  config: RoomConfig;
  myTeamCode: TeamCode | null;
  selectedTeam: TeamCode;
  onSelectTeam: (code: TeamCode) => void;
  teams: Record<TeamCode, TeamState>;
  playersMap: Map<number, Player>;
  soldRecords: Record<number, SoldRecord>;
  onTogglePlayingXi: (playerId: number) => void;
  onSetImpactSub: (playerId: number | null) => void;
  onSetCaptain: (playerId: number) => void;
}

export const SquadBuilder: React.FC<SquadBuilderProps> = ({
  config,
  myTeamCode,
  selectedTeam,
  onSelectTeam,
  teams,
  playersMap,
  soldRecords,
  onTogglePlayingXi,
  onSetImpactSub,
  onSetCaptain,
}) => {
  const team = teams[selectedTeam];
  const franchise = FRANCHISE_MAP[selectedTeam];
  const isUserTeam = selectedTeam === myTeamCode;

  const squadPlayers = useMemo(() => {
    return team.squadIds
      .map((id) => ({
        player: playersMap.get(id)!,
        sold: soldRecords[id],
      }))
      .filter((x) => Boolean(x.player))
      .sort((a, b) => (b.sold?.soldPriceLakh ?? 0) - (a.sold?.soldPriceLakh ?? 0));
  }, [team.squadIds, playersMap, soldRecords]);

  const roleCounts = useMemo(() => {
    const counts: Record<PlayerRole, number> = {
      BATTER: 0,
      WICKETKEEPER: 0,
      'ALL-ROUNDER': 0,
      BOWLER: 0,
    };
    for (const item of squadPlayers) {
      counts[item.player.role]++;
    }
    return counts;
  }, [squadPlayers]);

  const overseasCount = getOverseasCount(team.squadIds, playersMap);
  const totalSpent = config.initialPurseLakh - team.purseRemainingLakh;

  const xiSet = new Set(team.playingXiIds);
  const xiOverseasCount = team.playingXiIds.filter(
    (id) => playersMap.get(id)?.isOverseas
  ).length;

  const exportSquadCsv = () => {
    const header = 'Name,Role,Country,Set,BasePriceLakh,SoldPriceLakh,PlayingXI,ImpactSub,Captain\n';
    const rows = squadPlayers
      .map(({ player, sold }) =>
        [
          `"${player.name}"`,
          player.role,
          player.country,
          player.setCode,
          player.basePriceLakh,
          sold?.soldPriceLakh ?? 0,
          xiSet.has(player.id) ? 'Yes' : 'No',
          team.impactSubId === player.id ? 'Yes' : 'No',
          team.captainId === player.id ? 'Yes' : 'No',
        ].join(',')
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedTeam}_IPL_2027_Squad.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Team Selector Tabs */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
        {FRANCHISES.map((f) => {
          const active = f.code === selectedTeam;
          const count = teams[f.code].squadIds.length;
          return (
            <button
              key={f.code}
              onClick={() => onSelectTeam(f.code)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                active
                  ? 'bg-slate-800 border-amber-400 text-white'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: f.primaryColor }}
              />
              <span>{f.code}</span>
              <span className="text-[10px] text-slate-400 tabular-nums">({count})</span>
              {f.code === myTeamCode && (
                <span className="text-[9px] px-1 rounded bg-sky-500/20 text-sky-300">YOU</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Franchise Summary Header */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <span
              className="w-3.5 h-8 rounded-full"
              style={{ backgroundColor: franchise.primaryColor }}
            />
            <FranchiseEmblem code={franchise.code} size={34} />
            <div>
              <h2 className="text-2xl font-display font-bold text-white uppercase tracking-wide">
                {franchise.name} {isUserTeam ? '• Your Squad' : ''}
              </h2>
              <p className="text-xs text-slate-400">
                {franchise.city} • {franchise.tagline}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5">
            <div className="text-[10px] uppercase text-slate-400">Purse Left</div>
            <div className="text-lg font-display font-bold text-emerald-400 tabular-nums">
              {formatPrice(team.purseRemainingLakh)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5">
            <div className="text-[10px] uppercase text-slate-400">Total Spent</div>
            <div className="text-lg font-display font-bold text-amber-300 tabular-nums">
              {formatPrice(totalSpent)}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5">
            <div className="text-[10px] uppercase text-slate-400">Squad Size</div>
            <div className="text-lg font-display font-bold text-white tabular-nums">
              {squadPlayers.length} / {config.maxSquadSize}
            </div>
          </div>
          <div className="bg-slate-950/70 border border-slate-800 rounded-xl px-4 py-2.5">
            <div className="text-[10px] uppercase text-slate-400">Overseas</div>
            <div className="text-lg font-display font-bold text-sky-300 tabular-nums">
              {overseasCount} / {config.maxOverseas}
            </div>
          </div>
        </div>

        <button
          onClick={exportSquadCsv}
          disabled={squadPlayers.length === 0}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-xs font-semibold text-slate-100 transition cursor-pointer shrink-0"
        >
          <Download className="w-4 h-4 text-amber-400" />
          Export CSV
        </button>
      </div>

      {/* Eligibility Status Banner (Min 18/25 Rule) */}
      {config.minSquadSize > 0 && (
        <div
          className={`rounded-2xl p-4 border flex flex-wrap items-center justify-between gap-3 ${
            squadPlayers.length >= config.minSquadSize
              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="text-xs sm:text-sm font-semibold">
            {squadPlayers.length >= config.minSquadSize
              ? `✅ ELIGIBLE SQUAD (${squadPlayers.length}/${config.maxSquadSize} Players) — Ready to finalize your Playing XI lineup!`
              : `⚠️ INELIGIBLE SQUAD (${squadPlayers.length}/${config.minSquadSize} Minimum Required) — ${franchise.code} needs ${config.minSquadSize - squadPlayers.length} more player(s) to participate in the tournament.`}
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-950/70 border border-slate-700 tabular-nums">
            Min {config.minSquadSize} / Max {config.maxSquadSize}
          </span>
        </div>
      )}

      {/* Role Composition Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {(
          [
            { role: 'BATTER', label: 'Batters', target: '6–7' },
            { role: 'WICKETKEEPER', label: 'Wicketkeepers', target: '2–3' },
            { role: 'ALL-ROUNDER', label: 'All-Rounders', target: '5–6' },
            { role: 'BOWLER', label: 'Bowlers', target: '7–9' },
          ] as const
        ).map((r) => (
          <div
            key={r.role}
            className="bg-slate-900/65 border border-slate-800 rounded-xl p-3 flex items-center justify-between"
          >
            <div>
              <div className="text-xs text-slate-400">{r.label}</div>
              <div className="text-xl font-display font-bold text-white tabular-nums">
                {roleCounts[r.role]}
              </div>
            </div>
            <span className="text-[11px] text-slate-500">Ideal {r.target}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Bought Roster List (Left 7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/75 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-bold uppercase tracking-wide text-slate-100 flex items-center gap-2">
              <Users className="w-4 h-4 text-amber-400" />
              Acquired Players ({squadPlayers.length})
            </h3>
            {isUserTeam && (
              <span className="text-[11px] text-slate-400">
                Select up to 11 for Playing XI (max 4 ✈ OS)
              </span>
            )}
          </div>

          {squadPlayers.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No players acquired by {franchise.code} yet. Head to the Auction Podium to bid!
            </div>
          ) : (
            <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
              {squadPlayers.map(({ player, sold }) => {
                const inXi = xiSet.has(player.id);
                const isImpact = team.impactSubId === player.id;
                const isCapt = team.captainId === player.id;
                const xiBlockedByOs =
                  !inXi && player.isOverseas && xiOverseasCount >= 4;
                const xiBlockedByCount = !inXi && team.playingXiIds.length >= 11;

                return (
                  <div
                    key={player.id}
                    className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border transition ${
                      inXi
                        ? 'bg-emerald-500/10 border-emerald-500/40'
                        : isImpact
                          ? 'bg-violet-500/10 border-violet-500/40'
                          : 'bg-slate-950/55 border-slate-800/80'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{getCountryFlag(player.country)}</span>
                      <div>
                        <div className="font-semibold text-sm text-slate-100 flex flex-wrap items-center gap-1.5">
                          <span>{player.name}</span>
                          {isCapt && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-bold">
                              (C)
                            </span>
                          )}
                          <RoleBadge role={player.role} />
                          {player.isOverseas && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/35">
                              ✈ OS
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          {player.battingStyle}
                          {player.bowlingStyle ? ` • ${player.bowlingStyle}` : ''} • Bought for{' '}
                          <strong className="text-amber-300 tabular-nums">
                            {formatPrice(sold?.soldPriceLakh ?? player.basePriceLakh)}
                          </strong>
                        </div>
                      </div>
                    </div>

                    {isUserTeam && (
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          disabled={xiBlockedByOs || xiBlockedByCount}
                          onClick={() => onTogglePlayingXi(player.id)}
                          title={
                            xiBlockedByOs
                              ? 'Max 4 Overseas in Playing XI'
                              : xiBlockedByCount
                                ? 'Playing XI already has 11 players'
                                : 'Toggle in Playing XI'
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed ${
                            inXi
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700'
                          }`}
                        >
                          {inXi ? 'In XI ✓' : '+ XI'}
                        </button>
                        <button
                          onClick={() =>
                            onSetImpactSub(isImpact ? null : player.id)
                          }
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition cursor-pointer ${
                            isImpact
                              ? 'bg-violet-500 text-white border-violet-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                          }`}
                        >
                          {isImpact ? 'Impact ★' : 'Imp'}
                        </button>
                        <button
                          onClick={() => onSetCaptain(player.id)}
                          title="Make Captain"
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            isCapt
                              ? 'bg-amber-500 text-slate-950 border-amber-400'
                              : 'bg-slate-800 hover:bg-slate-700 text-slate-400 border-slate-700'
                          }`}
                        >
                          <Crown className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Playing XI & Impact Sub Board (Right 5 cols) */}
        <div className="lg:col-span-5 bg-gradient-to-b from-emerald-950/40 via-slate-900/90 to-slate-950 border border-emerald-500/25 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-display font-bold uppercase tracking-wide text-emerald-300 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" />
              Playing XI ({team.playingXiIds.length}/11)
            </h3>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${
                xiOverseasCount > 4
                  ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                  : 'bg-slate-900 border-slate-700 text-slate-300'
              }`}
            >
              ✈ {xiOverseasCount}/4 OS
            </span>
          </div>

          {team.playingXiIds.length > 0 && (
            <CricketFieldXI
              players={team.playingXiIds
                .map((id) => playersMap.get(id))
                .filter((p): p is Player => Boolean(p))}
              captainId={team.captainId}
              impactSub={
                team.impactSubId ? playersMap.get(team.impactSubId) ?? null : null
              }
            />
          )}

          {team.playingXiIds.length === 0 ? (
            <div className="py-10 text-center text-xs text-slate-400 space-y-2 border border-dashed border-slate-700 rounded-xl p-4">
              <UserPlus className="w-6 h-6 text-slate-500 mx-auto" />
              <p>
                {isUserTeam
                  ? 'Click "+ XI" next to your bought players to assemble your matchday Playing XI.'
                  : 'Playing XI builder is enabled for your controlled franchise.'}
              </p>
            </div>
          ) : (
            <div className="space-y-1.5">
              {team.playingXiIds.map((id, idx) => {
                const p = playersMap.get(id);
                if (!p) return null;
                const isCapt = team.captainId === p.id;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950/75 border border-slate-800 text-xs"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-5 h-5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center tabular-nums">
                        {idx + 1}
                      </span>
                      <span>{getCountryFlag(p.country)}</span>
                      <span className="font-semibold text-slate-100">
                        {p.name}
                        {isCapt ? ' (C)' : ''}
                        {p.role === 'WICKETKEEPER' ? ' (WK)' : ''}
                      </span>
                    </div>
                    <RoleBadge role={p.role} />
                  </div>
                );
              })}
            </div>
          )}

          {/* Impact Sub */}
          <div className="pt-2 border-t border-slate-800/80">
            <div className="text-[11px] uppercase tracking-wider text-violet-300 font-bold mb-2 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Impact Substitute
            </div>
            {team.impactSubId && playersMap.get(team.impactSubId) ? (
              <div className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-violet-500/15 border border-violet-500/40 text-xs">
                <span className="font-semibold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-violet-300" />
                  {playersMap.get(team.impactSubId)!.name}
                </span>
                <RoleBadge role={playersMap.get(team.impactSubId)!.role} />
              </div>
            ) : (
              <div className="text-xs text-slate-500">No Impact Player assigned yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
