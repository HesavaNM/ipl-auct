import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Check,
  Crown,
  Users,
  Gavel,
  ListFilter,
  Wifi,
  Share2,
  ShieldCheck,
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  Send,
  AlertCircle,
  SkipForward,
  Lock,
} from 'lucide-react';
import { FRANCHISES } from '../data/teams';
import { Player, RoomSnapshot, TeamCode } from '../types/auction';
import { formatPrice, getCountryFlag } from '../utils/auctionEngine';
import { RoleBadge, TeamBadge } from './TeamBadge';
import { CricketAuctionLogo, CricketFieldMini, FranchiseEmblem } from './CricketArt';

interface WaitingLobbyProps {
  room: RoomSnapshot;
  myMemberId: string;
  players: Player[];
  wsError: string | null;
  onSelectTeam: (code: TeamCode | null) => void;
  onReadyForRetain: () => void;
  onAdvanceToRetain: () => void;
  onToggleRetain: (playerId: number) => void;
  onSendTrade: (toTeam: TeamCode, offeredPlayerId: number, requestedPlayerId: number) => void;
  onRespondTrade: (tradeId: string, accept: boolean) => void;
  onRequestAuction: () => void;
  onAdmitMember: (requestId: string) => void;
  onRejectMember: (requestId: string) => void;
  onStartAuction: (openExplorerFirst: boolean) => void;
  onLeaveRoom: () => void;
}

export const WaitingLobby: React.FC<WaitingLobbyProps> = ({
  room,
  myMemberId,
  players,
  wsError,
  onSelectTeam,
  onReadyForRetain,
  onAdvanceToRetain,
  onToggleRetain,
  onSendTrade,
  onRespondTrade,
  onRequestAuction,
  onAdmitMember,
  onRejectMember,
  onStartAuction,
  onLeaveRoom,
}) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [lanIps, setLanIps] = useState<string[]>([]);

  // Trade composer state
  const [tradeTargetTeam, setTradeTargetTeam] = useState<TeamCode | ''>('');
  const [offeredPlayerId, setOfferedPlayerId] = useState<number | ''>('');
  const [requestedPlayerId, setRequestedPlayerId] = useState<number | ''>('');

  const isCreator = room.creatorId === myMemberId;
  const myMember = room.members.find((m) => m.id === myMemberId);
  const isTradeStage = room.lobbyStage === 'trade';
  const isRetainStage = room.lobbyStage === 'retain';

  const playersMap = useMemo(() => {
    const map = new Map<number, Player>();
    for (const p of players) map.set(p.id, p);
    return map;
  }, [players]);

  useEffect(() => {
    fetch('/api/network-info')
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.ips)) setLanIps(d.ips);
      })
      .catch(() => {});
  }, []);

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'http://127.0.0.1:5173';
  const port =
    typeof window !== 'undefined' && window.location.port ? `:${window.location.port}` : '';
  const inviteLink = `${currentOrigin}/?room=${room.roomCode}`;
  const lanLink =
    lanIps.length > 0 ? `http://${lanIps[0]}${port}/?room=${room.roomCode}` : null;

  const copyText = (text: string, which: 'code' | 'link') => {
    navigator.clipboard?.writeText(text);
    if (which === 'code') {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1800);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1800);
    }
  };

  const memberByTeam = new Map<TeamCode, (typeof room.members)[number]>();
  for (const m of room.members) {
    if (m.teamCode) memberByTeam.set(m.teamCode, m);
  }
  const creatorMember = room.members.find((m) => m.isCreator);
  const teamMembers = room.members.filter((m) => m.teamCode !== null);
  const tradeReadySet = new Set(room.tradeReadyMemberIds || []);
  const tradeReadyCount = teamMembers.filter((m) => tradeReadySet.has(m.id)).length;
  const allTradeReady = teamMembers.length > 0 && tradeReadyCount === teamMembers.length;

  const readySet = new Set(room.readyMemberIds || []);
  const readyCount = teamMembers.filter((m) => readySet.has(m.id)).length;
  const allTeamsReady = teamMembers.length > 0 && readyCount === teamMembers.length;

  const myTeamCode = myMember?.teamCode ?? null;
  const myTeamState = myTeamCode ? room.teams[myTeamCode] : null;
  const amITradeReady = myMember ? tradeReadySet.has(myMember.id) : false;
  const amIReady = myMember ? readySet.has(myMember.id) : false;

  const myBaseRoster = useMemo(() => {
    if (!myTeamState) return [];
    return myTeamState.baseRosterIds
      .map((id) => playersMap.get(id))
      .filter((p): p is Player => Boolean(p));
  }, [myTeamState, playersMap]);

  const otherJoinedTeams = teamMembers
    .filter((m) => m.teamCode && m.teamCode !== myTeamCode)
    .map((m) => m.teamCode as TeamCode);

  const effectiveTargetTeam =
    tradeTargetTeam && otherJoinedTeams.includes(tradeTargetTeam)
      ? tradeTargetTeam
      : otherJoinedTeams[0] || '';

  const targetBaseRoster = useMemo(() => {
    if (!effectiveTargetTeam) return [];
    return room.teams[effectiveTargetTeam].baseRosterIds
      .filter((id) => !room.soldRecords[id])
      .map((id) => playersMap.get(id))
      .filter((p): p is Player => Boolean(p));
  }, [effectiveTargetTeam, room.teams, room.soldRecords, playersMap]);

  const myTradeablePlayers = myBaseRoster.filter((p) => !room.soldRecords[p.id]);

  const incomingTrades = (room.tradeRequests || []).filter(
    (t) => myTeamCode && t.toTeam === myTeamCode
  );
  const outgoingTrades = (room.tradeRequests || []).filter(
    (t) => myTeamCode && t.fromTeam === myTeamCode
  );

  return (
    <div className="min-h-screen bg-stadium px-4 py-8 sm:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Stage Progress Stepper + Room Banner */}
        <div className="bg-slate-900/90 border border-emerald-500/35 rounded-2xl p-6 shadow-2xl space-y-5">
          <CricketFieldMini />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <CricketAuctionLogo size={52} />
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300 bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 rounded-full mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isTradeStage
                    ? 'Phase 1 of 3 • Inter-Team Trade Window (No Time Limit)'
                    : 'Phase 2 of 3 • Retain Up to 6 Players & Request Auction'}
                </div>
                <h1 className="text-3xl font-display font-bold text-white uppercase tracking-wide">
                  {isTradeStage ? 'Inter-Team Trade Window' : 'Player Retention & Auction Ready'}
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Host: <strong className="text-amber-300">{creatorMember?.name}</strong> •{' '}
                  {isTradeStage
                    ? 'Trade freely with no time limit. Once every team clicks Ready for Retain, Admin admits everyone to the Retain Page.'
                    : 'Retain up to 6 players; all remaining unretained players enter the live auction!'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-3 bg-slate-950/90 border border-slate-700 rounded-2xl px-5 py-2.5">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                    Room Code
                  </div>
                  <div className="text-2xl font-mono font-bold tracking-widest text-amber-400">
                    {room.roomCode}
                  </div>
                </div>
                <button
                  onClick={() => copyText(room.roomCode, 'code')}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition cursor-pointer"
                  title="Copy Room Code"
                >
                  {copiedCode ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800/80 text-xs">
            <div className="flex flex-wrap items-center gap-2 text-slate-300">
              <Share2 className="w-4 h-4 text-sky-400" />
              <span>Invite Link:</span>
              <code className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-sky-300 font-mono">
                {inviteLink}
              </code>
              <button
                onClick={() => copyText(inviteLink, 'link')}
                className="px-3 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/40 text-sky-200 font-semibold transition cursor-pointer"
              >
                {copiedLink ? 'Copied!' : 'Copy Link'}
              </button>
              {lanLink && (
                <span className="text-slate-400">
                  • Wi-Fi/LAN:{' '}
                  <code className="text-emerald-300 font-mono">{lanLink}</code>
                </span>
              )}
            </div>

            <div className="text-slate-400 tabular-nums">
              Purse:{' '}
              <strong className="text-amber-300">
                {formatPrice(room.config.initialPurseLakh)}
              </strong>{' '}
              • Min Squad: <strong className="text-slate-200">{room.config.minSquadSize}/25</strong>{' '}
              • Timer:{' '}
              <strong className="text-slate-200">
                {room.config.timerSeconds > 0 ? `${room.config.timerSeconds}s` : 'Manual'}
              </strong>
            </div>
          </div>
        </div>

        {wsError && (
          <div className="flex items-center gap-2.5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{wsError}</span>
          </div>
        )}

        {/* Pending Join Requests (Creator Admit Panel) */}
        {isCreator && room.pendingRequests && room.pendingRequests.length > 0 && (
          <div className="bg-amber-500/10 border border-amber-400/50 rounded-2xl p-4 space-y-3">
            <div className="text-sm font-bold text-amber-300 uppercase tracking-wide">
              Pending Join Requests ({room.pendingRequests.length})
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {room.pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-3 bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2.5"
                >
                  <div>
                    <div className="text-sm font-bold text-white">{req.name}</div>
                    <div className="text-xs text-slate-400">Wants to manage {req.teamCode}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onAdmitMember(req.id)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer"
                    >
                      Admit ✓
                    </button>
                    <button
                      onClick={() => onRejectMember(req.id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 text-xs font-semibold border border-rose-500/40 cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 10 Franchise Slots */}
        <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-display font-bold uppercase tracking-wide text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-400" />
              Franchise Managers ({teamMembers.length}/10 Joined •{' '}
              {isTradeStage
                ? `${tradeReadyCount}/${teamMembers.length} Ready for Retain`
                : `${readyCount}/${teamMembers.length} Requested Auction`}
              )
            </h2>
            <div className="flex items-center gap-2">
              {isCreator && myTeamCode && (
                <button
                  onClick={() => onSelectTeam(null)}
                  className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-600 text-xs text-slate-200 font-semibold cursor-pointer"
                >
                  Step Down to Host-Only
                </button>
              )}
              <span className="text-xs text-slate-400">
                {isCreator && !myTeamCode
                  ? 'Click any open team to also play as a manager'
                  : 'Click an open team to switch'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {FRANCHISES.map((f) => {
              const holder = memberByTeam.get(f.code);
              const isMe = holder?.id === myMemberId;
              const holderTradeReady = holder ? tradeReadySet.has(holder.id) : false;
              const holderReady = holder ? readySet.has(holder.id) : false;
              const retCount = room.teams[f.code].squadIds.length;

              return (
                <button
                  key={f.code}
                  disabled={Boolean(holder)}
                  onClick={() => onSelectTeam(f.code)}
                  className={`relative text-left p-4 rounded-xl border transition ${
                    isMe
                      ? 'bg-slate-900 border-amber-400 ring-2 ring-amber-400/30'
                      : holder
                        ? 'bg-slate-900/95 border-emerald-500/40 cursor-default'
                        : 'bg-slate-950/50 border-slate-800 border-dashed hover:border-emerald-500/60 cursor-pointer'
                  }`}
                >
                  <div
                    className="absolute top-0 inset-x-0 h-1 rounded-t-xl"
                    style={{ backgroundColor: f.primaryColor }}
                  />
                  <div className="flex items-center justify-between">
                    <span
                      className="font-display font-bold text-xl tracking-wider inline-flex items-center gap-1.5"
                      style={{
                        color: f.primaryColor === '#004BA0' ? '#60A5FA' : f.primaryColor,
                      }}
                    >
                      <FranchiseEmblem code={f.code} size={20} />
                      {f.code}
                    </span>
                    {holder ? (
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded ${
                          (isRetainStage ? holderReady : holderTradeReady)
                            ? 'bg-emerald-500 text-slate-950'
                            : isTradeStage
                              ? 'bg-sky-500/20 text-sky-300'
                              : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        <Wifi className="w-2.5 h-2.5" />
                        {isRetainStage
                          ? holderReady
                            ? 'READY ✓'
                            : 'RETAINING'
                          : holderTradeReady
                            ? 'READY ✓'
                            : 'TRADING'}
                      </span>
                    ) : (
                      <span className="text-[10px] text-emerald-400 uppercase font-semibold">
                        {isCreator ? 'Play ' + f.code : 'Open'}
                      </span>
                    )}
                  </div>

                  <div className="mt-2 min-h-[40px]">
                    {holder ? (
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                          {holder.isCreator && (
                            <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                          )}
                          <span className="truncate">{holder.name}</span>
                        </div>
                        <div className="text-[11px] text-slate-400 tabular-nums">
                          {isRetainStage
                            ? `Retained: ${retCount}/6 • ${formatPrice(room.teams[f.code].purseRemainingLakh)}`
                            : `Squad: ${room.teams[f.code].baseRosterIds.length} players`}
                        </div>
                      </div>
                    ) : (
                      <div className="text-xs text-slate-500">
                        Click to claim {f.code}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* STAGE 1: Unlimited TRADE PAGE */}
        {isTradeStage && myTeamCode && myTeamState && (
          <div className="bg-slate-900/85 border border-sky-500/40 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-display font-bold uppercase tracking-wide text-sky-300 flex items-center gap-2">
                  <ArrowLeftRight className="w-5 h-5" />
                  Player Trade Desk ({myTeamCode} • {myBaseRoster.length} Players)
                </h2>
                <p className="text-xs text-slate-400">
                  Trade players with other joined teams at your own pace. Click{' '}
                  <strong className="text-emerald-300">Ready for Retain</strong> once you finish trading.
                </p>
              </div>
              <button
                onClick={onReadyForRetain}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer shrink-0 ${
                  amITradeReady
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                    : 'bg-sky-500 hover:bg-sky-400 text-slate-950'
                }`}
              >
                {amITradeReady ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Ready for Retain ✓ (Click to Trade More)
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Done Trading • Ready for Retain
                  </>
                )}
              </button>
            </div>

            {incomingTrades.length > 0 && (
              <div className="bg-sky-500/10 border border-sky-400/50 rounded-xl p-4 space-y-2.5">
                <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                  Incoming Trade Requests ({incomingTrades.length})
                </div>
                {incomingTrades.map((tr) => {
                  const offered = playersMap.get(tr.offeredPlayerId);
                  const requested = playersMap.get(tr.requestedPlayerId);
                  return (
                    <div
                      key={tr.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-950/80 border border-slate-800 rounded-xl p-3 text-xs"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <TeamBadge code={tr.fromTeam} size="xs" />
                        <span className="text-slate-300">
                          <strong>{tr.fromMemberName}</strong> offers{' '}
                          <strong className="text-emerald-300">{offered?.name}</strong> for your{' '}
                          <strong className="text-amber-300">{requested?.name}</strong>
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onRespondTrade(tr.id, true)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                        >
                          Accept Trade ✓
                        </button>
                        <button
                          onClick={() => onRespondTrade(tr.id, false)}
                          className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/35 text-rose-300 font-semibold border border-rose-500/40 cursor-pointer"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {otherJoinedTeams.length === 0 ? (
              <div className="text-xs text-slate-400 py-6 text-center border border-dashed border-slate-700 rounded-xl">
                Waiting for another team manager to join so you can send trade requests.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end bg-slate-950/60 border border-slate-800 rounded-xl p-4">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-semibold">
                    Trade With Team
                  </label>
                  <select
                    value={effectiveTargetTeam}
                    onChange={(e) => {
                      setTradeTargetTeam(e.target.value as TeamCode);
                      setRequestedPlayerId('');
                    }}
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    {otherJoinedTeams.map((code) => (
                      <option key={code} value={code}>
                        {code} ({memberByTeam.get(code)?.name})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-semibold">
                    You Offer ({myTeamCode})
                  </label>
                  <select
                    value={offeredPlayerId}
                    onChange={(e) =>
                      setOfferedPlayerId(e.target.value ? Number(e.target.value) : '')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    <option value="">Select your player...</option>
                    {myTradeablePlayers.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] text-slate-400 mb-1 font-semibold">
                    You Request ({effectiveTargetTeam})
                  </label>
                  <select
                    value={requestedPlayerId}
                    onChange={(e) =>
                      setRequestedPlayerId(e.target.value ? Number(e.target.value) : '')
                    }
                    className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-white"
                  >
                    <option value="">Select target player...</option>
                    {targetBaseRoster.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.role})
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  disabled={!effectiveTargetTeam || !offeredPlayerId || !requestedPlayerId}
                  onClick={() => {
                    if (effectiveTargetTeam && offeredPlayerId && requestedPlayerId) {
                      onSendTrade(
                        effectiveTargetTeam,
                        Number(offeredPlayerId),
                        Number(requestedPlayerId)
                      );
                      setOfferedPlayerId('');
                      setRequestedPlayerId('');
                    }
                  }}
                  className="px-4 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-slate-950 font-bold text-xs transition cursor-pointer"
                >
                  Send Trade Request
                </button>
              </div>
            )}

            {outgoingTrades.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] text-slate-400 font-semibold uppercase">
                  Sent Trade Requests
                </div>
                {outgoingTrades.map((tr) => (
                  <div
                    key={tr.id}
                    className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 text-xs text-slate-300"
                  >
                    <span>
                      Offered <strong>{playersMap.get(tr.offeredPlayerId)?.name}</strong> to{' '}
                      <TeamBadge code={tr.toTeam} size="xs" /> for{' '}
                      <strong>{playersMap.get(tr.requestedPlayerId)?.name}</strong>
                    </span>
                    <button
                      onClick={() => onRespondTrade(tr.id, false)}
                      className="text-rose-400 hover:text-rose-300 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* STAGE 2: RETAIN PAGE (Max 6 Players + Request for Auction) */}
        {isRetainStage && myTeamCode && myTeamState && (
          <div className="bg-slate-900/85 border border-emerald-500/40 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h2 className="text-lg font-display font-bold uppercase tracking-wide text-emerald-300 flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Retain Page • {myTeamCode} ({myTeamState.squadIds.length}/6 Retained)
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Retain up to <strong className="text-white">6 players</strong> from your {myBaseRoster.length}-player squad. Unretained players automatically go into the Auction Pool. Remaining Purse:{' '}
                  <strong className="text-amber-300 tabular-nums">
                    {formatPrice(myTeamState.purseRemainingLakh)}
                  </strong>
                </p>
              </div>

              <button
                onClick={onRequestAuction}
                className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer shrink-0 ${
                  amIReady
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                    : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                }`}
              >
                {amIReady ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    Auction Requested ✓ (Click to Edit)
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Request for Auction (Ready)
                  </>
                )}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
              {myBaseRoster.map((p) => {
                const isRetained = myTeamState.squadIds.includes(p.id);
                const retRec = room.soldRecords[p.id];
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={!isRetained && myTeamState.squadIds.length >= 6}
                    onClick={() => onToggleRetain(p.id)}
                    className={`text-left p-3 rounded-xl border transition flex items-center justify-between gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isRetained
                        ? 'bg-emerald-500/15 border-emerald-400 text-white'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-600 text-slate-200'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-xs truncate">
                        {getCountryFlag(p.country)} {p.name}
                      </div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <RoleBadge role={p.role} />
                        <span className="text-[10px] text-slate-400">{p.cappedStatus}</span>
                      </div>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2 py-1 rounded-lg shrink-0 ${
                        isRetained
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-slate-800 text-slate-300'
                      }`}
                    >
                      {isRetained && retRec
                        ? `Retained ${formatPrice(retRec.soldPriceLakh)}`
                        : 'Retain'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <button
            onClick={onLeaveRoom}
            className="px-5 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-sm font-semibold transition cursor-pointer"
          >
            Leave Room
          </button>

          {isCreator ? (
            isTradeStage ? (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {!allTradeReady && (
                  <span className="text-xs text-amber-300 text-center sm:text-right">
                    {teamMembers.length === 0
                      ? 'Waiting for team managers to join...'
                      : `Waiting for players to click Ready for Retain (${tradeReadyCount}/${teamMembers.length})`}
                  </span>
                )}
                <button
                  disabled={!allTradeReady}
                  onClick={onAdvanceToRetain}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-lg tracking-wider uppercase shadow-xl transition cursor-pointer"
                >
                  <SkipForward className="w-5 h-5" />
                  Admit Teams to Retain Page →
                </button>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                {!allTeamsReady && (
                  <span className="text-xs text-amber-300 text-center sm:text-right">
                    {teamMembers.length === 0
                      ? 'Waiting for team managers to join...'
                      : `Waiting for Auction Request from all teams (${readyCount}/${teamMembers.length})`}
                  </span>
                )}
                <button
                  disabled={!allTeamsReady}
                  onClick={() => onStartAuction(true)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed border border-slate-600 text-slate-100 font-semibold text-sm transition cursor-pointer"
                >
                  <ListFilter className="w-4 h-4 text-sky-400" />
                  Start & Select Sets First
                </button>
                <button
                  disabled={!allTeamsReady}
                  onClick={() => onStartAuction(false)}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-lg tracking-wider uppercase shadow-xl shadow-amber-500/25 transition cursor-pointer"
                >
                  <Gavel className="w-5 h-5" />
                  Start Live Auction
                </button>
              </div>
            )
          ) : (
            <div className="px-6 py-3.5 rounded-xl bg-slate-900/90 border border-slate-700 text-sm text-slate-300 text-center">
              {isTradeStage
                ? amITradeReady
                  ? 'Ready for Retain ✓ — Waiting for Admin to admit everyone to Retain Page...'
                  : 'Trade players above, then click "Done Trading • Ready for Retain".'
                : amIReady
                  ? 'Auction Requested ✓ — Waiting for Admin to start the auction...'
                  : 'Retain up to 6 players above, then click "Request for Auction".'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
