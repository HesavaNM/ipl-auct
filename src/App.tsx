import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Gavel,
  Users,
  Search,
  Trophy,
  LogOut,
  Sparkles,
  Crown,
} from 'lucide-react';
import rawPlayers574 from './data/players574.json';
import { RETAINED_STARS } from './data/retainedStars';
import { FRANCHISE_MAP } from './data/teams';
import {
  Player,
  RoomConfig,
  RoomSnapshot,
  TeamCode,
} from './types/auction';
import { formatPrice } from './utils/auctionEngine';
import { SetupScreen } from './components/SetupScreen';
import { WaitingLobby } from './components/WaitingLobby';
import { AuctionPodium } from './components/AuctionPodium';
import { PlayerExplorer } from './components/PlayerExplorer';
import { SquadBuilder } from './components/SquadBuilder';
import { LeaderboardView } from './components/LeaderboardView';
import { CricketAuctionLogo } from './components/CricketArt';

const SESSION_KEY = 'ipl_2027_room_session';
const BASE_PLAYERS = rawPlayers574 as Player[];

type ActiveTab = 'podium' | 'explorer' | 'squad' | 'standings';


function getWsUrl(): string {
  return 'wss://ipl-auc-1.onrender.com/ws';
}

export function App() {
  const initialRoomParam = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('room') || '').trim().toUpperCase();
  }, []);

  const [room, setRoom] = useState<RoomSnapshot | null>(null);
  const [myMemberId, setMyMemberId] = useState<string | null>(null);
  const [wsError, setWsError] = useState<string | null>(null);
  const [connecting, setConnecting] = useState(false);
  const [pendingApproval, setPendingApproval] = useState<{
    roomCode: string;
    teamCode: TeamCode;
    memberName: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('podium');
  const [inspectedTeam, setInspectedTeam] = useState<TeamCode>('RCB');
  const [shortlistedIds, setShortlistedIds] = useState<Set<number>>(new Set());

  const wsRef = useRef<WebSocket | null>(null);
  const pendingActionRef = useRef<Record<string, unknown> | null>(null);

  const connectAndSend = useCallback((payload: Record<string, unknown>) => {
    setWsError(null);
    const existing = wsRef.current;
    if (existing && existing.readyState === WebSocket.OPEN) {
      existing.send(JSON.stringify(payload));
      return;
    }
    if (existing && existing.readyState === WebSocket.CONNECTING) {
      pendingActionRef.current = payload;
      return;
    }

    setConnecting(true);
    pendingActionRef.current = payload;
    const ws = new WebSocket(getWsUrl());
    wsRef.current = ws;

    ws.onopen = () => {
      setConnecting(false);
      if (pendingActionRef.current) {
        ws.send(JSON.stringify(pendingActionRef.current));
        pendingActionRef.current = null;
      }
    };

    ws.onmessage = (ev) => {
      try {
        const msg = JSON.parse(ev.data);
        if (msg.type === 'JOINED') {
          setPendingApproval(null);
          const joinedRoom = msg.room as RoomSnapshot;
          const mId = msg.memberId as string;
          setRoom(joinedRoom);
          setMyMemberId(mId);
          const me = joinedRoom.members.find((m) => m.id === mId);
          if (me?.teamCode) setInspectedTeam(me.teamCode);
          sessionStorage.setItem(
            SESSION_KEY,
            JSON.stringify({ roomCode: joinedRoom.roomCode, memberId: mId })
          );
          const url = new URL(window.location.href);
          url.searchParams.set('room', joinedRoom.roomCode);
          window.history.replaceState({}, '', url.toString());
        } else if (msg.type === 'ROOM_STATE') {
          setRoom(msg.room as RoomSnapshot);
        } else if (msg.type === 'PENDING_APPROVAL') {
          setPendingApproval({
            roomCode: msg.roomCode,
            teamCode: msg.teamCode,
            memberName: msg.memberName,
          });
        } else if (msg.type === 'ERROR') {
          setPendingApproval(null);
          const errText: string = msg.message || 'Action failed';
          if (errText.includes('not found') || errText.includes('no longer exists')) {
            sessionStorage.removeItem(SESSION_KEY);
          }
          setWsError(errText);
        }
      } catch {
        // ignore malformed frames
      }
    };

    ws.onerror = () => {
      setConnecting(false);
      setWsError(
        'Could not connect to the multiplayer auction server. Make sure the server is running (npm start).'
      );
    };

    ws.onclose = () => {
      setConnecting(false);
      if (wsRef.current === ws) {
        wsRef.current = null;
      }
    };
  }, []);

  // Auto-reconnect on refresh if session exists in this tab
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { roomCode: string; memberId: string };
        if (saved.roomCode && saved.memberId) {
          connectAndSend({
            type: 'JOIN_ROOM',
            roomCode: saved.roomCode,
            memberId: saved.memberId,
          });
        }
      }
    } catch {
      // ignore
    }
  }, [connectAndSend]);

  const sendAction = useCallback(
    (payload: Record<string, unknown>) => {
      const ws = wsRef.current;
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify(payload));
        return;
      }
      // Attempt transparent reconnect if session exists
      try {
        const raw = sessionStorage.getItem(SESSION_KEY);
        if (raw) {
          const saved = JSON.parse(raw) as { roomCode: string; memberId: string };
          if (saved.roomCode && saved.memberId) {
            connectAndSend({
              type: 'JOIN_ROOM',
              roomCode: saved.roomCode,
              memberId: saved.memberId,
            });
            setWsError('Reconnecting to room... please tap again.');
            return;
          }
        }
      } catch {
        // ignore
      }
      setWsError('Disconnected from room. Please rejoin.');
    },
    [connectAndSend]
  );

  const handleCreateRoom = (
    memberName: string,
    config: RoomConfig,
    requireApproval: boolean
  ) => {
    connectAndSend({ type: 'CREATE_ROOM', memberName, config, requireApproval });
  };

  const handleJoinRoom = (
    roomCode: string,
    memberName: string,
    teamCode: TeamCode
  ) => {
    connectAndSend({ type: 'JOIN_ROOM', roomCode, memberName, teamCode });
  };

  const handleLeaveRoom = () => {
    sessionStorage.removeItem(SESSION_KEY);
    wsRef.current?.close();
    wsRef.current = null;
    setRoom(null);
    setMyMemberId(null);
    setWsError(null);
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
  };

  const players = useMemo<Player[]>(() => {
    if (!room) return [...RETAINED_STARS, ...BASE_PLAYERS];
    return room.config.includeRetainedStars
      ? [...RETAINED_STARS, ...BASE_PLAYERS]
      : [...RETAINED_STARS, ...BASE_PLAYERS];
  }, [room]);

  const playersMap = useMemo(() => {
    const map = new Map<number, Player>();
    for (const p of players) map.set(p.id, p);
    return map;
  }, [players]);

  const unsoldIdsSet = useMemo(
    () => new Set(room?.unsoldIds ?? []),
    [room?.unsoldIds]
  );

  const passedMemberIdsSet = useMemo(
    () => new Set(room?.passedMemberIds ?? []),
    [room?.passedMemberIds]
  );

  const handleToggleShortlist = (playerId: number) => {
    setShortlistedIds((prev) => {
      const next = new Set(prev);
      if (next.has(playerId)) next.delete(playerId);
      else next.add(playerId);
      return next;
    });
  };

  if (!room || !myMemberId) {
    return (
      <SetupScreen
        initialRoomCode={initialRoomParam}
        wsError={wsError}
        connecting={connecting}
        pendingApproval={pendingApproval}
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
      />
    );
  }

  const myMember = room.members.find((m) => m.id === myMemberId);
  if (!myMember) {
    return null;
  }

  if (room.phase === 'lobby') {
    return (
      <WaitingLobby
        room={room}
        myMemberId={myMemberId}
        players={players}
        wsError={wsError}
        onSelectTeam={(teamCode) => sendAction({ type: 'SELECT_TEAM', teamCode })}
        onReadyForRetain={() => sendAction({ type: 'READY_FOR_RETAIN' })}
        onAdvanceToRetain={() => sendAction({ type: 'ADVANCE_TO_RETAIN' })}
        onToggleRetain={(playerId) => sendAction({ type: 'TOGGLE_RETAIN', playerId })}
        onSendTrade={(toTeam, offeredPlayerId, requestedPlayerId) =>
          sendAction({
            type: 'SEND_TRADE_REQUEST',
            toTeam,
            offeredPlayerId,
            requestedPlayerId,
          })
        }
        onRespondTrade={(tradeId, accept) =>
          sendAction({ type: 'RESPOND_TRADE_REQUEST', tradeId, accept })
        }
        onRequestAuction={() => sendAction({ type: 'REQUEST_AUCTION' })}
        onAdmitMember={(requestId) => sendAction({ type: 'ADMIT_MEMBER', requestId })}
        onRejectMember={(requestId) => sendAction({ type: 'REJECT_MEMBER', requestId })}
        onStartAuction={(openExplorerFirst) => {
          setActiveTab(openExplorerFirst ? 'explorer' : 'podium');
          sendAction({ type: 'START_AUCTION', openExplorerFirst });
        }}
        onLeaveRoom={handleLeaveRoom}
      />
    );
  }

  const isFinished = room.phase === 'finished';
  const effectiveTab: ActiveTab =
    isFinished && activeTab === 'podium' ? 'squad' : activeTab;

  const isCreator = room.creatorId === myMemberId;
  const myTeamState = myMember.teamCode ? room.teams[myMember.teamCode] : null;
  const myFranchise = myMember.teamCode ? FRANCHISE_MAP[myMember.teamCode] : null;
  const currentPlayer =
    room.currentPlayerId !== null
      ? playersMap.get(room.currentPlayerId) ?? null
      : null;

  const soldCount = Object.keys(room.soldRecords).length;
  const unsoldCount = room.unsoldIds.length;
  const upcomingCount = Math.max(0, players.length - soldCount - unsoldCount);

  return (
    <div className="min-h-screen bg-stadium flex flex-col">
      {/* Sticky Broadcast Navbar */}
      <header className="sticky top-0 z-30 bg-slate-950/90 backdrop-blur-md border-b border-slate-800/90">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <CricketAuctionLogo size={40} />
            <div>
              <div className="font-display font-bold text-lg sm:text-xl tracking-wider text-white leading-none flex items-center gap-2">
                IPL 2027 AUCTION
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 font-mono">
                  <Sparkles className="w-2.5 h-2.5" />
                  {room.roomCode}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1.5 flex-wrap">
                {isCreator && <Crown className="w-3 h-3 text-amber-400" />}
                <strong className="text-slate-200">{myMember.name}</strong>
                {myFranchise && myTeamState ? (
                  <>
                    <span>•</span>
                    <strong style={{ color: myFranchise.primaryColor }}>
                      {myFranchise.code}
                    </strong>
                    <span>• Purse:</span>
                    <strong className="text-emerald-400 tabular-nums">
                      {formatPrice(myTeamState.purseRemainingLakh)}
                    </strong>
                    <span>• Squad:</span>
                    <strong className="text-slate-200">
                      {myTeamState.squadIds.length}/{room.config.maxSquadSize}
                    </strong>
                  </>
                ) : (
                  <span className="text-amber-300 font-semibold">• Auctioneer / Host</span>
                )}
              </div>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center gap-1.5 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
            {(
              [
                ...(!isFinished
                  ? [{ id: 'podium', label: 'Live Podium', icon: Gavel }]
                  : []),
                { id: 'explorer', label: `Players (${players.length})`, icon: Search },
                {
                  id: 'squad',
                  label: myTeamState
                    ? `${isFinished ? 'Build Lineup' : 'My Squad'} (${myTeamState.squadIds.length})`
                    : 'Team Squads',
                  icon: Users,
                },
                { id: 'standings', label: 'Standings', icon: Trophy },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = effectiveTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as ActiveTab)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">{tab.label}</span>
                  <span className="md:hidden">
                    {tab.id === 'podium'
                      ? 'Bid'
                      : tab.id === 'explorer'
                        ? 'Players'
                        : tab.id === 'squad'
                          ? 'Squad'
                          : 'Stats'}
                  </span>
                </button>
              );
            })}
          </nav>

          <button
            onClick={handleLeaveRoom}
            title="Leave Auction Room"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-950/60 border border-slate-800 hover:border-rose-500/40 text-xs text-slate-400 hover:text-rose-300 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Leave</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-5">
        {effectiveTab === 'podium' && !isFinished && (
          <AuctionPodium
            roomCode={room.roomCode}
            config={room.config}
            members={room.members}
            myMember={myMember}
            isCreator={isCreator}
            currentPlayer={currentPlayer}
            currentBidLakh={room.currentBidLakh}
            currentBidderTeam={room.currentBidderTeam}
            currentBidderName={room.currentBidderName}
            bidHistory={room.bidHistory}
            passedMemberIds={passedMemberIdsSet}
            timeLeft={room.timeLeft}
            isPaused={room.isPaused}
            hammerResult={room.hammerResult}
            teams={room.teams}
            playersMap={playersMap}
            shortlistedIds={shortlistedIds}
            customQueueIds={room.customQueueIds}
            upcomingCount={upcomingCount}
            soldCount={soldCount}
            unsoldCount={unsoldCount}
            onUserBid={(amountLakh) => sendAction({ type: 'PLACE_BID', amountLakh })}
            onUserPass={() => sendAction({ type: 'PASS_PLAYER' })}
            onHammerNow={() => sendAction({ type: 'HAMMER_NOW' })}
            onTogglePause={() => sendAction({ type: 'TOGGLE_PAUSE' })}
            onNextPlayer={() => sendAction({ type: 'NEXT_PLAYER' })}
            onToggleShortlist={handleToggleShortlist}
            onInspectTeam={(code) => {
              setInspectedTeam(code);
              setActiveTab('squad');
            }}
            onOpenExplorer={() => setActiveTab('explorer')}
            onReauctionUnsold={() => sendAction({ type: 'REAUCTION_UNSOLD' })}
            onQueueCategory={(category) => sendAction({ type: 'QUEUE_CATEGORY', category })}
            onFinishAuction={() => {
              sendAction({ type: 'FINISH_AUCTION' });
              setActiveTab('squad');
            }}
          />
        )}

        {effectiveTab === 'explorer' && (
          <PlayerExplorer
            players={players}
            isCreator={isCreator}
            soldRecords={room.soldRecords}
            unsoldIds={unsoldIdsSet}
            shortlistedIds={shortlistedIds}
            customQueueIds={room.customQueueIds}
            currentPlayerId={room.currentPlayerId}
            onAuctionNow={(playerId) => {
              sendAction({ type: 'AUCTION_PLAYER_NOW', playerId });
              setActiveTab('podium');
            }}
            onQueuePlayers={(playerIds) => {
              sendAction({ type: 'QUEUE_PLAYERS', playerIds });
              setActiveTab('podium');
            }}
            onQueueCategory={(category) => {
              sendAction({ type: 'QUEUE_CATEGORY', category });
              setActiveTab('podium');
            }}
            onClearQueue={() => sendAction({ type: 'CLEAR_QUEUE' })}
            onToggleShortlist={handleToggleShortlist}
            onReauctionUnsold={() => {
              sendAction({ type: 'REAUCTION_UNSOLD' });
              setActiveTab('podium');
            }}
          />
        )}

        {effectiveTab === 'squad' && (
          <SquadBuilder
            config={room.config}
            myTeamCode={myMember.teamCode}
            selectedTeam={inspectedTeam}
            onSelectTeam={setInspectedTeam}
            teams={room.teams}
            playersMap={playersMap}
            soldRecords={room.soldRecords}
            onTogglePlayingXi={(playerId) => {
              if (!myTeamState) return;
              const inXi = myTeamState.playingXiIds.includes(playerId);
              const nextXi = inXi
                ? myTeamState.playingXiIds.filter((id) => id !== playerId)
                : [...myTeamState.playingXiIds, playerId];
              sendAction({ type: 'UPDATE_LINEUP', playingXiIds: nextXi });
            }}
            onSetImpactSub={(impactSubId) =>
              sendAction({ type: 'UPDATE_LINEUP', impactSubId })
            }
            onSetCaptain={(playerId) => {
              if (!myTeamState) return;
              sendAction({
                type: 'UPDATE_LINEUP',
                captainId: myTeamState.captainId === playerId ? null : playerId,
              });
            }}
          />
        )}

        {effectiveTab === 'standings' && (
          <LeaderboardView
            config={room.config}
            myTeamCode={myMember.teamCode}
            teams={room.teams}
            playersMap={playersMap}
            soldRecords={room.soldRecords}
            onInspectTeam={(code) => {
              setInspectedTeam(code);
              setActiveTab('squad');
            }}
          />
        )}
      </main>
    </div>
  );
}

export default App;
