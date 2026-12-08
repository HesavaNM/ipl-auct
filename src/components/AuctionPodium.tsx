import React from 'react';
import {
  Gavel,
  Star,
  SkipForward,
  Pause,
  Play,
  ShieldAlert,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  ListOrdered,
  Sparkles,
  Crown,
} from 'lucide-react';
import {
  AuctionCategory,
  BidEntry,
  HammerResult,
  Player,
  RoomConfig,
  RoomMember,
  TeamCode,
  TeamState,
} from '../types/auction';
import { FRANCHISES, FRANCHISE_MAP } from '../data/teams';
import {
  AUCTION_CATEGORIES,
  canTeamBid,
  formatPrice,
  formatPriceShort,
  getCountryFlag,
  getNextBidAmount,
  getNextBidStep,
  getOverseasCount,
} from '../utils/auctionEngine';
import { RoleBadge, TeamBadge } from './TeamBadge';
import { CricketBallIcon, FranchiseEmblem } from './CricketArt';

interface AuctionPodiumProps {
  roomCode: string;
  config: RoomConfig;
  members: RoomMember[];
  myMember: RoomMember;
  isCreator: boolean;
  currentPlayer: Player | null;
  currentBidLakh: number | null;
  currentBidderTeam: TeamCode | null;
  currentBidderName: string | null;
  bidHistory: BidEntry[];
  passedMemberIds: Set<string>;
  timeLeft: number;
  isPaused: boolean;
  hammerResult: HammerResult | null;
  teams: Record<TeamCode, TeamState>;
  playersMap: Map<number, Player>;
  shortlistedIds: Set<number>;
  customQueueIds: number[];
  upcomingCount: number;
  soldCount: number;
  unsoldCount: number;
  onUserBid: (amountLakh: number) => void;
  onUserPass: () => void;
  onHammerNow: () => void;
  onTogglePause: () => void;
  onNextPlayer: () => void;
  onToggleShortlist: (playerId: number) => void;
  onInspectTeam: (teamCode: TeamCode) => void;
  onOpenExplorer: () => void;
  onReauctionUnsold: () => void;
  onQueueCategory: (category: AuctionCategory) => void;
  onFinishAuction: () => void;
}

export const AuctionPodium: React.FC<AuctionPodiumProps> = ({
  roomCode,
  config,
  members,
  myMember,
  isCreator,
  currentPlayer,
  currentBidLakh,
  currentBidderTeam,
  currentBidderName,
  bidHistory,
  passedMemberIds,
  timeLeft,
  isPaused,
  hammerResult,
  teams,
  playersMap,
  shortlistedIds,
  customQueueIds,
  upcomingCount,
  soldCount,
  unsoldCount,
  onUserBid,
  onUserPass,
  onHammerNow,
  onTogglePause,
  onNextPlayer,
  onToggleShortlist,
  onInspectTeam,
  onOpenExplorer,
  onReauctionUnsold,
  onQueueCategory,
  onFinishAuction,
}) => {
  const myTeamCode = myMember.teamCode;
  const userTeamState = myTeamCode ? teams[myTeamCode] : null;
  const userFranchise = myTeamCode ? FRANCHISE_MAP[myTeamCode] : null;
  const userPassed = passedMemberIds.has(myMember.id);

  const memberByTeam = new Map<TeamCode, RoomMember>();
  for (const m of members) {
    if (m.teamCode) memberByTeam.set(m.teamCode, m);
  }

  const nextBidLakh = currentPlayer
    ? getNextBidAmount(currentBidLakh, currentPlayer.basePriceLakh)
    : 0;

  const userBidCheck =
    currentPlayer && userTeamState
      ? canTeamBid(userTeamState, currentPlayer, nextBidLakh, config, playersMap)
      : { allowed: false, reason: 'Auctioneer / Host does not bid' };

  const isUserLeading = myTeamCode !== null && currentBidderTeam === myTeamCode;

  const getStageLabel = () => {
    if (hammerResult) {
      return hammerResult.type === 'SOLD' ? 'SOLD!' : 'UNSOLD';
    }
    if (isPaused) return 'PAUSED';
    if (config.timerSeconds === 0) return 'MANUAL BIDDING';
    if (timeLeft <= 3) return 'GOING TWICE...';
    if (timeLeft <= 6) return 'GOING ONCE...';
    return 'LIVE BIDDING';
  };

  const timerPct =
    config.timerSeconds > 0 ? Math.max(0, (timeLeft / config.timerSeconds) * 100) : 100;

  if (!currentPlayer) {
    return (
      <div className="max-w-4xl mx-auto py-14 px-4 text-center space-y-6">
        <div className="w-20 h-20 rounded-2xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center mx-auto">
          <Gavel className="w-10 h-10 text-amber-400" />
        </div>
        <h2 className="text-3xl font-display font-bold text-white">
          AUCTION POOL COMPLETE
        </h2>
        <p className="text-slate-400 max-w-lg mx-auto text-sm">
          All queued players have gone under the hammer! {soldCount} players sold, {unsoldCount}{' '}
          players unsold.
          {isCreator
            ? ' Bring unsold players back for an Accelerated Round or select specific players from the Pool Explorer.'
            : ' Waiting for the Auction Creator to select more players or start an Accelerated Round.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {isCreator && unsoldCount > 0 && (
            <button
              onClick={onReauctionUnsold}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
            >
              Run Accelerated Round ({unsoldCount} Unsold)
            </button>
          )}
          <button
            onClick={onOpenExplorer}
            className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-slate-100 font-semibold text-sm transition cursor-pointer"
          >
            Browse Player Pool
          </button>
        </div>
      </div>
    );
  }

  const isShortlisted = shortlistedIds.has(currentPlayer.id);
  const leadingFranchise = currentBidderTeam ? FRANCHISE_MAP[currentBidderTeam] : null;
  const userOverseas = userTeamState
    ? getOverseasCount(userTeamState.squadIds, playersMap)
    : 0;

  return (
    <div className="space-y-4">
      {/* Top 10-Team Purse & Manager Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
        {FRANCHISES.map((f) => {
          const ts = teams[f.code];
          const manager = memberByTeam.get(f.code);
          const isLeading = currentBidderTeam === f.code && !hammerResult;
          const isMe = f.code === myTeamCode;
          const hasPassed = manager ? passedMemberIds.has(manager.id) : false;
          const overseas = getOverseasCount(ts.squadIds, playersMap);

          return (
            <button
              key={f.code}
              onClick={() => onInspectTeam(f.code)}
              title={
                manager
                  ? `${f.name} — Managed by ${manager.name}`
                  : `${f.name} — No manager joined`
              }
              className={`relative text-left p-2.5 rounded-xl border transition-all cursor-pointer ${
                isLeading
                  ? 'bg-slate-900 border-amber-400 ring-2 ring-amber-400/40 scale-[1.02]'
                  : isMe
                    ? 'bg-slate-900/90 border-sky-500/60 hover:border-sky-400'
                    : manager
                      ? 'bg-slate-900/65 border-slate-800 hover:border-slate-600'
                      : 'bg-slate-950/45 border-slate-900 opacity-45 hover:opacity-75'
              }`}
            >
              <div
                className="absolute top-0 inset-x-0 h-0.5 rounded-t-xl"
                style={{ backgroundColor: f.primaryColor }}
              />
              <div className="flex items-center justify-between gap-1">
                <span
                  className="font-display font-bold text-sm tracking-wider inline-flex items-center gap-1"
                  style={{
                    color: f.primaryColor === '#004BA0' ? '#60A5FA' : f.primaryColor,
                  }}
                >
                  <FranchiseEmblem code={f.code} size={15} />
                  {f.code}
                </span>
                {isLeading ? (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 animate-pulse">
                    BID
                  </span>
                ) : hasPassed ? (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                    PASS
                  </span>
                ) : isMe ? (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/40">
                    YOU
                  </span>
                ) : null}
              </div>

              <div className="text-[10px] text-slate-300 truncate font-medium mt-0.5 flex items-center gap-1">
                {manager ? (
                  <>
                    {manager.isCreator && (
                      <Crown className="w-2.5 h-2.5 text-amber-400 shrink-0" />
                    )}
                    <span className="truncate">{manager.name}</span>
                  </>
                ) : (
                  <span className="text-slate-600">Unclaimed</span>
                )}
              </div>

              <div className="text-xs font-bold text-slate-100 tabular-nums mt-1">
                {formatPriceShort(ts.purseRemainingLakh)}
              </div>
              <div className="text-[10px] text-slate-400 tabular-nums flex items-center justify-between mt-0.5">
                <span
                  className={
                    ts.squadIds.length >= config.minSquadSize
                      ? 'text-emerald-400 font-semibold'
                      : 'text-amber-300'
                  }
                >
                  {ts.squadIds.length}/{config.maxSquadSize}
                </span>
                <span>✈ {overseas}/{config.maxOverseas}</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Creator Category Set Launcher */}
      {isCreator && (
        <div className="bg-slate-900/75 border border-slate-800 rounded-xl px-4 py-2.5 flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 mr-1">
            Launch Set:
          </span>
          {AUCTION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => onQueueCategory(cat.id)}
              className="px-2.5 py-1 rounded-lg bg-slate-950/70 hover:bg-amber-500 hover:text-slate-950 border border-slate-800 hover:border-amber-400 text-[11px] font-semibold text-slate-300 transition cursor-pointer"
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}

      {/* Room & Creator Controls Meta Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-900/60 border border-slate-800/80 rounded-xl px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="px-2 py-0.5 rounded bg-slate-950 border border-slate-700 font-mono font-bold text-amber-300">
            ROOM {roomCode}
          </span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
            <ListOrdered className="w-3.5 h-3.5" />
            Set #{currentPlayer.setNo} • {currentPlayer.setCode}
          </span>
          <span className="text-slate-600">|</span>
          {customQueueIds.length > 0 ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-500/35 text-sky-300 font-semibold">
              <Sparkles className="w-3 h-3" />
              Selected Queue: {customQueueIds.length} left
            </span>
          ) : (
            <span className="text-slate-400">
              Upcoming: <strong className="text-slate-200">{upcomingCount}</strong> • Sold:{' '}
              <strong className="text-emerald-400">{soldCount}</strong> • Unsold:{' '}
              <strong className="text-rose-400">{unsoldCount}</strong>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenExplorer}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-700 transition cursor-pointer"
          >
            {isCreator ? 'Select / Pick Player' : 'Browse Player Pool'}
          </button>

          {isCreator && (
            <>
              {config.timerSeconds > 0 && !hammerResult && (
                <button
                  onClick={onTogglePause}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-medium border border-slate-700 transition cursor-pointer"
                >
                  {isPaused ? (
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Pause className="w-3.5 h-3.5 text-amber-400" />
                  )}
                  {isPaused ? 'Resume' : 'Pause'}
                </button>
              )}
              <button
                onClick={hammerResult ? onNextPlayer : onHammerNow}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-semibold border border-amber-500/40 transition cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" />
                {hammerResult ? 'Next Player' : 'Hammer Now'}
              </button>
              <button
                onClick={onFinishAuction}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 font-semibold border border-emerald-500/40 transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Finish & Build Lineups
              </button>
            </>
          )}
        </div>
      </div>

      {/* Main Auction Stage Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Player Spotlight Card (Left 7 cols) */}
        <div className="lg:col-span-7 relative bg-gradient-to-br from-slate-900/95 via-slate-900/85 to-slate-950 border border-slate-800 rounded-2xl p-5 sm:p-6 overflow-hidden shadow-2xl">
          <div
            className="absolute -top-24 -right-24 w-64 h-64 rounded-full blur-3xl opacity-20 pointer-events-none"
            style={{
              backgroundColor: leadingFranchise?.primaryColor || '#F59E0B',
            }}
          />

          {/* Hammer Overlay Stamp */}
          {hammerResult && (
            <div className="absolute inset-0 z-20 bg-slate-950/85 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center">
              <div
                className={`animate-gavel px-8 py-4 rounded-2xl border-4 font-display font-bold text-5xl sm:text-6xl tracking-widest uppercase shadow-2xl ${
                  hammerResult.type === 'SOLD'
                    ? 'border-emerald-400 text-emerald-300 bg-emerald-950/70'
                    : 'border-rose-500 text-rose-400 bg-rose-950/70'
                }`}
              >
                {hammerResult.type}
              </div>
              {hammerResult.type === 'SOLD' && hammerResult.teamCode && hammerResult.priceLakh ? (
                <div className="mt-5 space-y-2">
                  <div className="text-slate-300 text-sm">
                    <span className="font-bold text-white text-lg">{currentPlayer.name}</span>{' '}
                    acquired by
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <TeamBadge code={hammerResult.teamCode} size="lg" showName />
                  </div>
                  {hammerResult.memberName && (
                    <div className="text-xs text-slate-400">
                      Manager: <strong className="text-slate-200">{hammerResult.memberName}</strong>
                    </div>
                  )}
                  <div className="text-3xl font-display font-bold text-amber-400 tabular-nums">
                    {formatPrice(hammerResult.priceLakh)}
                  </div>
                  {hammerResult.teamCode === myTeamCode && userFranchise && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-bold">
                      <CheckCircle2 className="w-4 h-4" />
                      Welcome to {userFranchise.name}!
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-5 text-slate-300 text-sm">
                  No bids placed for <strong className="text-white">{currentPlayer.name}</strong>.
                  Moved to Unsold Pool.
                </div>
              )}

              {isCreator ? (
                <button
                  onClick={onNextPlayer}
                  className="mt-6 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition cursor-pointer"
                >
                  Bring Next Player →
                </button>
              ) : (
                <div className="mt-5 text-xs text-slate-400">
                  Advancing to next player...
                </div>
              )}
            </div>
          )}

          {/* Top badges */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <CricketBallIcon className="w-4 h-4" />
              <span className="px-2.5 py-0.5 rounded-md bg-slate-800 border border-slate-700 text-slate-300 text-xs font-mono">
                #{currentPlayer.id}
              </span>
              <RoleBadge role={currentPlayer.role} />
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                  currentPlayer.cappedStatus === 'Capped'
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                    : 'bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {currentPlayer.cappedStatus}
              </span>
              {currentPlayer.isOverseas && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/35">
                  ✈ Overseas
                </span>
              )}
              {currentPlayer.isRetainedStar && (
                <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/35">
                  ★ Retained Star
                </span>
              )}
            </div>

            <button
              onClick={() => onToggleShortlist(currentPlayer.id)}
              title={isShortlisted ? 'Remove from shortlist' : 'Shortlist player'}
              className={`p-2 rounded-xl border transition cursor-pointer ${
                isShortlisted
                  ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                  : 'bg-slate-800/70 border-slate-700 text-slate-400 hover:text-amber-300'
              }`}
            >
              <Star className={`w-4 h-4 ${isShortlisted ? 'fill-amber-400' : ''}`} />
            </button>
          </div>

          {/* Player Name & Country */}
          <div className="mt-5 flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-slate-800/90 border border-slate-700 flex flex-col items-center justify-center shrink-0 shadow-inner">
              <span className="text-3xl sm:text-4xl leading-none">
                {getCountryFlag(currentPlayer.country)}
              </span>
              <span className="text-[10px] font-bold text-slate-400 mt-1 uppercase">
                {currentPlayer.country.slice(0, 3)}
              </span>
            </div>
            <div>
              <h2 className="text-3xl sm:text-4xl font-display font-bold text-white tracking-tight leading-none">
                {currentPlayer.name}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300 mt-2">
                <span>{currentPlayer.country}</span>
                {currentPlayer.stateAssoc && (
                  <span className="text-slate-400">• {currentPlayer.stateAssoc}</span>
                )}
                <span className="text-slate-400">• Age {currentPlayer.age} (2027)</span>
              </div>
            </div>
          </div>

          {/* Skills & Base Price */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-6">
            <div className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Batting Style
              </div>
              <div className="text-sm font-bold text-slate-100 mt-0.5">
                {currentPlayer.battingStyle === 'RHB' ? 'Right-Handed' : 'Left-Handed'}
              </div>
            </div>
            <div className="bg-slate-950/60 border border-slate-800/90 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-slate-500 font-semibold">
                Bowling Style
              </div>
              <div className="text-sm font-bold text-slate-100 mt-0.5 truncate">
                {currentPlayer.bowlingStyle || 'Occasional / None'}
              </div>
            </div>
            <div className="col-span-2 sm:col-span-1 bg-amber-500/10 border border-amber-500/30 rounded-xl p-3">
              <div className="text-[11px] uppercase tracking-wider text-amber-300/80 font-semibold">
                Base Price
              </div>
              <div className="text-lg font-display font-bold text-amber-300 tabular-nums mt-0.5">
                {formatPrice(currentPlayer.basePriceLakh)}
              </div>
            </div>
          </div>

          {/* Career Caps & Previous Franchises */}
          <div className="grid grid-cols-4 gap-2 mt-4">
            {[
              { label: 'IPL Matches', val: currentPlayer.iplCaps },
              { label: 'T20Is', val: currentPlayer.t20Caps },
              { label: 'ODIs', val: currentPlayer.odiCaps },
              { label: 'Tests', val: currentPlayer.testCaps },
            ].map((stat) => (
              <div
                key={stat.label}
                className="bg-slate-950/45 border border-slate-800/70 rounded-xl py-2.5 px-3 text-center"
              >
                <div className="text-xl font-display font-bold text-white tabular-nums">
                  {stat.val}
                </div>
                <div className="text-[10px] uppercase tracking-wider text-slate-400">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
            <div>
              2024 Team:{' '}
              <strong className="text-slate-200">{currentPlayer.team2024 || 'None'}</strong>
            </div>
            <div>
              Previous IPL Teams:{' '}
              <strong className="text-slate-200">
                {currentPlayer.previousTeams || 'Uncapped / New'}
              </strong>
            </div>
          </div>
        </div>

        {/* Manual Bidding Console (Right 5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wider uppercase px-2.5 py-1 rounded-full border ${
                  isPaused
                    ? 'bg-amber-500/20 border-amber-400/50 text-amber-300'
                    : timeLeft <= 5 && config.timerSeconds > 0
                      ? 'bg-rose-500/20 border-rose-400/50 text-rose-300 animate-pulse'
                      : 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                {getStageLabel()}
              </span>
              {config.timerSeconds > 0 && (
                <span className="font-display font-bold text-2xl tabular-nums text-white">
                  {timeLeft}s
                </span>
              )}
            </div>

            {config.timerSeconds > 0 && (
              <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    timeLeft <= 4
                      ? 'bg-rose-500'
                      : timeLeft <= 8
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${timerPct}%` }}
                />
              </div>
            )}

            {/* Current Highest Bid Display */}
            <div
              key={`${currentPlayer.id}-${currentBidLakh}`}
              className="animate-bid-pop rounded-2xl p-4 border bg-slate-950/75"
              style={{
                borderColor: leadingFranchise
                  ? `${leadingFranchise.primaryColor}88`
                  : 'rgb(51 65 85)',
              }}
            >
              <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                {currentBidLakh === null ? 'Opening Reserve Price' : 'Current Highest Bid'}
              </div>
              <div className="flex items-baseline justify-between gap-3 mt-1">
                <div className="text-4xl sm:text-5xl font-display font-bold text-amber-400 tabular-nums">
                  {formatPrice(currentBidLakh ?? currentPlayer.basePriceLakh)}
                </div>
                {currentBidderTeam ? (
                  <div className="text-right">
                    <TeamBadge code={currentBidderTeam} size="md" />
                    <div className="text-[11px] text-slate-300 mt-1 font-medium">
                      {isUserLeading ? 'You hold highest bid!' : currentBidderName}
                    </div>
                  </div>
                ) : (
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800 text-slate-400">
                    Waiting for Manual Bid
                  </span>
                )}
              </div>
            </div>

            {/* Member Manual Bid Controls */}
            {!userTeamState || !myTeamCode ? (
              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-center space-y-1.5">
                <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center justify-center gap-1.5">
                  <Crown className="w-4 h-4" />
                  Auctioneer / Host Mode
                </div>
                <p className="text-xs text-slate-400">
                  You manage the room, launch category sets, and drop the hammer. Joined team managers place bids from their devices.
                </p>
              </div>
            ) : (
            <div className="space-y-2.5 pt-1">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>
                  {myMember.name} ({myTeamCode}):{' '}
                  <strong className="text-emerald-400 tabular-nums">
                    {formatPrice(userTeamState.purseRemainingLakh)}
                  </strong>
                </span>
                <span>
                  Squad:{' '}
                  <strong className="text-slate-100">
                    {userTeamState.squadIds.length}/{config.maxSquadSize}
                  </strong>{' '}
                  • OS:{' '}
                  <strong className="text-slate-100">
                    {userOverseas}/{config.maxOverseas}
                  </strong>
                </span>
              </div>

              {!userBidCheck.allowed ? (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  <span>{userBidCheck.reason}</span>
                </div>
              ) : (
                <>
                  <button
                    disabled={isUserLeading || !!hammerResult || isPaused}
                    onClick={() => onUserBid(nextBidLakh)}
                    className={`w-full py-3.5 px-5 rounded-xl font-display font-bold text-xl tracking-wider uppercase flex items-center justify-center gap-2.5 transition shadow-lg ${
                      isUserLeading || hammerResult
                        ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 cursor-default'
                        : isPaused
                          ? 'bg-slate-800 border border-slate-700 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 shadow-amber-500/20 cursor-pointer active:scale-[0.99]'
                    }`}
                  >
                    <Gavel className="w-5 h-5" />
                    {isUserLeading
                      ? 'You Hold Highest Bid'
                      : currentBidLakh === null
                        ? `Open Bid • ${formatPrice(nextBidLakh)}`
                        : `Raise Paddle • ${formatPrice(nextBidLakh)} (+${getNextBidStep(currentBidLakh)}L)`}
                  </button>

                  {!isUserLeading && !hammerResult && !isPaused && (
                    <div className="grid grid-cols-3 gap-2">
                      {[50, 100, 200].map((jump) => {
                        const jumpAmount =
                          (currentBidLakh ?? currentPlayer.basePriceLakh) + jump;
                        const jumpAllowed = canTeamBid(
                          userTeamState,
                          currentPlayer,
                          jumpAmount,
                          config,
                          playersMap
                        ).allowed;
                        return (
                          <button
                            key={jump}
                            disabled={!jumpAllowed}
                            onClick={() => onUserBid(jumpAmount)}
                            className="py-2 px-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 disabled:opacity-35 disabled:cursor-not-allowed border border-slate-700 text-xs font-semibold text-slate-200 tabular-nums transition cursor-pointer flex items-center justify-center gap-1"
                          >
                            <TrendingUp className="w-3 h-3 text-amber-400" />
                            +{formatPriceShort(jump).replace('₹', '')}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}

              {!isUserLeading && !hammerResult && (
                <button
                  onClick={onUserPass}
                  disabled={userPassed || isPaused}
                  className="w-full py-2.5 rounded-xl bg-slate-800/70 hover:bg-slate-800 disabled:opacity-50 border border-slate-700 text-slate-300 text-xs font-semibold transition cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <XCircle className="w-3.5 h-3.5 text-slate-400" />
                  {userPassed
                    ? `You Passed on ${currentPlayer.name}`
                    : `Pass on ${currentPlayer.name}`}
                </button>
              )}
            </div>
            )}
          </div>

          {/* Live Manual Bid Log */}
          <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-4 flex-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
              Live Bid Log ({bidHistory.length})
            </div>
            {bidHistory.length === 0 ? (
              <div className="text-xs text-slate-500 py-4 text-center">
                No automatic bids — waiting for a member to open bidding at{' '}
                {formatPrice(currentPlayer.basePriceLakh)}.
              </div>
            ) : (
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {bidHistory.slice(0, 8).map((b, idx) => (
                  <div
                    key={b.id}
                    className={`flex items-center justify-between px-3 py-1.5 rounded-lg text-xs border ${
                      idx === 0
                        ? 'bg-amber-500/10 border-amber-500/30 text-slate-100'
                        : 'bg-slate-950/50 border-slate-800/70 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate">
                      <TeamBadge code={b.teamCode} size="xs" />
                      <span className="truncate font-medium">
                        {b.memberName}
                        {b.teamCode === myTeamCode ? ' (You)' : ''}
                      </span>
                    </div>
                    <span className="font-bold tabular-nums text-amber-300 shrink-0">
                      {formatPrice(b.amountLakh)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
