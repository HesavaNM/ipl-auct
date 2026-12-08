import React, { useEffect, useState } from 'react';
import {
  Trophy,
  Gavel,
  Users,
  Timer,
  Sparkles,
  LogIn,
  PlusCircle,
  AlertCircle,
  CheckCircle2,
  UserCheck,
} from 'lucide-react';
import { FRANCHISES } from '../data/teams';
import { RoomConfig, TeamCode } from '../types/auction';
import { CricketAuctionLogo, CricketFieldMini, FranchiseEmblem } from './CricketArt';

interface RoomPreview {
  exists: boolean;
  roomCode: string;
  phase: 'lobby' | 'live';
  config: RoomConfig;
  members: { name: string; teamCode: TeamCode; isCreator: boolean; connected: boolean }[];
  takenTeams: TeamCode[];
}

interface SetupScreenProps {
  initialRoomCode: string;
  wsError: string | null;
  connecting: boolean;
  pendingApproval: { roomCode: string; teamCode: TeamCode; memberName: string } | null;
  onCreateRoom: (memberName: string, config: RoomConfig, requireApproval: boolean) => void;
  onJoinRoom: (roomCode: string, memberName: string, teamCode: TeamCode) => void;
}

export const SetupScreen: React.FC<SetupScreenProps> = ({
  initialRoomCode,
  wsError,
  connecting,
  pendingApproval,
  onCreateRoom,
  onJoinRoom,
}) => {
  const [mode, setMode] = useState<'create' | 'join'>(
    initialRoomCode ? 'join' : 'create'
  );
  const [memberName, setMemberName] = useState('');
  const [selectedTeam, setSelectedTeam] = useState<TeamCode>('RCB');
  const [roomCodeInput, setRoomCodeInput] = useState(initialRoomCode);
  const [roomPreview, setRoomPreview] = useState<RoomPreview | null>(null);
  const [roomLookupError, setRoomLookupError] = useState<string | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);

  // Creator config
  const [purseCr, setPurseCr] = useState<number>(120);
  const [minSquadSize, setMinSquadSize] = useState<number>(18);
  const [timerSeconds, setTimerSeconds] = useState<number>(20);
  const [includeRetainedStars, setIncludeRetainedStars] = useState<boolean>(true);
  const [requireApproval, setRequireApproval] = useState<boolean>(false);

  // Fetch room preview when joining
  useEffect(() => {
    if (mode !== 'join') return;
    const code = roomCodeInput.trim().toUpperCase();
    if (code.length < 4) {
      setRoomPreview(null);
      setRoomLookupError(null);
      return;
    }

    let cancelled = false;
    const timer = setTimeout(async () => {
      setLookupLoading(true);
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(code)}`);
        if (cancelled) return;
        if (!res.ok) {
          setRoomPreview(null);
          setRoomLookupError(code.length >= 6 ? `Room "${code}" not found.` : null);
        } else {
          const data = (await res.json()) as RoomPreview;
          setRoomPreview(data);
          setRoomLookupError(null);
          // Auto-pick first available team if currently selected is taken
          if (data.takenTeams.includes(selectedTeam)) {
            const firstFree = FRANCHISES.find((f) => !data.takenTeams.includes(f.code));
            if (firstFree) setSelectedTeam(firstFree.code);
          }
        }
      } catch {
        if (!cancelled) {
          setRoomLookupError('Unable to reach auction server.');
        }
      } finally {
        if (!cancelled) setLookupLoading(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [mode, roomCodeInput, selectedTeam]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim()) return;
    if (mode === 'create') {
      onCreateRoom(
        memberName.trim(),
        {
          initialPurseLakh: purseCr * 100,
          maxSquadSize: 25,
          minSquadSize,
          maxOverseas: 8,
          timerSeconds,
          includeRetainedStars,
        },
        requireApproval
      );
    } else {
      onJoinRoom(roomCodeInput.trim().toUpperCase(), memberName.trim(), selectedTeam);
    }
  };

  const takenByMap = new Map<TeamCode, string>();
  if (mode === 'join' && roomPreview) {
    for (const m of roomPreview.members) {
      takenByMap.set(m.teamCode, m.name);
    }
  }

  const isSelectedTaken = mode === 'join' && takenByMap.has(selectedTeam);

  return (
    <div className="min-h-screen bg-stadium flex flex-col justify-between px-4 py-8 sm:px-8">
      <form onSubmit={handleSubmit} className="max-w-6xl w-full mx-auto space-y-7">
        {/* Hero Header */}
        <CricketFieldMini />
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-6">
          <div className="flex items-start gap-4">
            <CricketAuctionLogo size={58} />
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-xs font-semibold tracking-wider uppercase mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                TATA IPL 2027 Multiplayer Auction Stadium
              </div>
              <h1 className="text-4xl sm:text-5xl font-display font-bold tracking-tight text-white">
                CREATE OR JOIN AN <span className="text-amber-400">AUCTION ROOM</span>
              </h1>
              <p className="text-slate-400 mt-2 max-w-2xl text-sm sm:text-base">
                Real-time multiplayer auction with <strong className="text-slate-200">100% manual bidding</strong> — no AI bots.
                One Auction Creator opens a room, and every member joins with their name, picks their franchise, trades &amp; retains, and bids live from their purse.
              </p>
            </div>
          </div>

          {/* Create / Join Switcher */}
          <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => setMode('create')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                mode === 'create'
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <PlusCircle className="w-4 h-4" />
              Create Room
            </button>
            <button
              type="button"
              onClick={() => setMode('join')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-bold transition cursor-pointer ${
                mode === 'join'
                  ? 'bg-sky-500 text-slate-950 shadow'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <LogIn className="w-4 h-4" />
              Join Room
            </button>
          </div>
        </div>

        {pendingApproval && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-500/15 border border-amber-400/50 text-amber-200 text-sm">
            <Sparkles className="w-5 h-5 text-amber-400 animate-spin shrink-0" />
            <span>
              Request sent to Room <strong>{pendingApproval.roomCode}</strong> as{' '}
              <strong>{pendingApproval.memberName}</strong> ({pendingApproval.teamCode}). Waiting for the Auction Creator to admit you...
            </span>
          </div>
        )}

        {wsError && (
          <div className="flex items-center gap-2.5 p-4 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-sm">
            <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{wsError}</span>
          </div>
        )}

        {/* Member Identity & Room Code */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Your Name (Shown to All Room Members)
            </label>
            <input
              type="text"
              required
              maxLength={30}
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Enter your name (e.g. Aarav, Priya, Rohit)"
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400 text-sm font-medium"
            />
          </div>

          {mode === 'join' ? (
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Room Code (From Auction Creator)
              </label>
              <input
                type="text"
                required
                maxLength={8}
                value={roomCodeInput}
                onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                placeholder="Enter 6-character Room Code (e.g. K7X92M)"
                className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-700 text-amber-300 font-mono font-bold tracking-widest uppercase placeholder:text-slate-500 placeholder:tracking-normal placeholder:font-sans focus:outline-none focus:border-sky-400 text-base"
              />
              {lookupLoading && (
                <div className="text-xs text-slate-400">Checking room...</div>
              )}
              {roomLookupError && (
                <div className="text-xs text-rose-400">{roomLookupError}</div>
              )}
              {roomPreview && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-300 pt-1">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    Room <strong>{roomPreview.roomCode}</strong> found •{' '}
                    {roomPreview.members.length}/10 members joined •{' '}
                    Purse: ₹{roomPreview.config.initialPurseLakh / 100} Cr
                  </span>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-slate-900/75 border border-slate-800 rounded-2xl p-5 flex flex-col justify-center space-y-1.5">
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                Auction Creator Controls
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Initially you create the room as <strong className="text-slate-200">Admin / Host</strong> without a team. Once inside the room, you can optionally claim an open team to play too!
              </p>
              <label className="inline-flex items-center gap-2 pt-1 text-xs text-slate-300 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={requireApproval}
                  onChange={(e) => setRequireApproval(e.target.checked)}
                  className="rounded border-slate-600 bg-slate-950 text-amber-500 focus:ring-amber-400"
                />
                Require my approval (Admit button) before members enter
              </label>
            </div>
          )}
        </section>

        {/* Franchise Selection (Join Mode Only — Creator is Auctioneer/Host) */}
        {mode === 'join' && (
          <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold tracking-wide text-slate-100 uppercase flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Select Your IPL Team
            </h2>
            <span className="text-xs text-slate-400">
              {mode === 'join' && roomPreview
                ? `${10 - roomPreview.takenTeams.length} teams available`
                : 'Pick 1 of 10 Franchises'}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {FRANCHISES.map((team) => {
              const takenBy = takenByMap.get(team.code);
              const active = selectedTeam === team.code && !takenBy;
              return (
                <button
                  type="button"
                  key={team.code}
                  disabled={Boolean(takenBy)}
                  onClick={() => setSelectedTeam(team.code)}
                  className={`group relative text-left p-4 rounded-xl border transition-all overflow-hidden ${
                    takenBy
                      ? 'bg-slate-950/60 border-slate-800/70 opacity-55 cursor-not-allowed'
                      : active
                        ? 'bg-slate-900/95 border-amber-400 shadow-lg scale-[1.01] cursor-pointer'
                        : 'bg-slate-900/55 border-slate-800 hover:border-slate-600 hover:bg-slate-900/80 cursor-pointer'
                  }`}
                  style={
                    active
                      ? { boxShadow: `0 0 25px -5px ${team.glowColor}` }
                      : undefined
                  }
                >
                  <div
                    className="absolute top-0 inset-x-0 h-1"
                    style={{ backgroundColor: team.primaryColor }}
                  />
                  <div className="flex items-center justify-between mb-2">
                    <span
                      className="font-display font-bold text-2xl tracking-wider inline-flex items-center gap-1.5"
                      style={{
                        color:
                          team.primaryColor === '#004BA0'
                            ? '#60A5FA'
                            : team.primaryColor,
                      }}
                    >
                      <FranchiseEmblem code={team.code} size={22} />
                      {team.code}
                    </span>
                    {takenBy ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/35 truncate max-w-[90px]">
                        {takenBy}
                      </span>
                    ) : active ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-400 text-slate-950">
                        SELECTED
                      </span>
                    ) : null}
                  </div>
                  <div className="font-semibold text-sm text-slate-100 leading-tight">
                    {team.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1">
                    {takenBy ? `Claimed by ${takenBy}` : team.tagline}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
        )}

        {/* Creator Room Configuration */}
        {mode === 'create' && (
          <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
                <Users className="w-4 h-4 text-amber-400" />
                Purse & Minimum Squad Rule
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[100, 120, 150].map((val) => (
                  <button
                    type="button"
                    key={val}
                    onClick={() => setPurseCr(val)}
                    className={`py-2.5 rounded-lg text-sm font-bold tabular-nums border transition cursor-pointer ${
                      purseCr === val
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    ₹{val} Cr
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1">
                {[
                  { label: 'Min 18 (Required)', val: 18 },
                  { label: 'Min 15', val: 15 },
                  { label: 'No Min (0)', val: 0 },
                ].map((m) => (
                  <button
                    type="button"
                    key={m.val}
                    onClick={() => setMinSquadSize(m.val)}
                    className={`py-2 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                      minSquadSize === m.val
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
                <Timer className="w-4 h-4 text-sky-400" />
                Bidding Countdown Timer
              </div>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: '15s', val: 15 },
                  { label: '20s', val: 20 },
                  { label: '30s', val: 30 },
                  { label: 'Manual', val: 0 },
                ].map((t) => (
                  <button
                    type="button"
                    key={t.val}
                    onClick={() => setTimerSeconds(t.val)}
                    className={`py-2.5 rounded-lg text-xs font-bold border transition cursor-pointer ${
                      timerSeconds === t.val
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-400">
                Resets automatically whenever any member places a manual bid. Creator can also pause or hammer manually anytime.
              </p>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
                <Sparkles className="w-4 h-4 text-violet-400" />
                2027 Player Pool
              </div>
              <button
                type="button"
                onClick={() => setIncludeRetainedStars(false)}
                className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                  !includeRetainedStars
                    ? 'bg-violet-500/20 border-violet-400 text-slate-100'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400'
                }`}
              >
                <div className="text-xs font-bold">Official 574 Auction List</div>
                <div className="text-[11px] text-slate-400">
                  Complete 79 sets from the TATA IPL Auction List PDF
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIncludeRetainedStars(true)}
                className={`w-full text-left p-2.5 rounded-xl border transition cursor-pointer ${
                  includeRetainedStars
                    ? 'bg-violet-500/20 border-violet-400 text-slate-100'
                    : 'bg-slate-950/50 border-slate-800 text-slate-400'
                }`}
              >
                <div className="text-xs font-bold">Mega Pool: 620 Players (+46 Retained Stars)</div>
                <div className="text-[11px] text-slate-400">
                  Includes Kohli, Dhoni, Bumrah, Rohit, Gill, Rashid & Cummins
                </div>
              </button>
            </div>
          </section>
        )}

        {/* Submit CTA */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={
              connecting ||
              !memberName.trim() ||
              (mode === 'join' && (!roomCodeInput.trim() || isSelectedTaken))
            }
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-45 disabled:cursor-not-allowed text-slate-950 font-display font-bold text-lg tracking-wider uppercase shadow-xl shadow-amber-500/25 transition cursor-pointer"
          >
            <Gavel className="w-5 h-5" />
            {mode === 'create'
              ? 'Create Auction Room (Host)'
              : `Join Room as ${selectedTeam}`}
          </button>
        </div>
      </form>

      <footer className="max-w-6xl w-full mx-auto mt-10 pt-4 border-t border-slate-900 text-center text-xs text-slate-500">
        TATA IPL 2027 Multiplayer Auction • Manual Member Bidding Only (No Auto-Bidding)
      </footer>
    </div>
  );
};
