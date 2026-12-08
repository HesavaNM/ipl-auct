export type PlayerRole = 'BATTER' | 'BOWLER' | 'ALL-ROUNDER' | 'WICKETKEEPER';

export type CappedStatus = 'Capped' | 'Uncapped' | 'Associate';

export interface Player {
  id: number;
  setNo: number;
  setCode: string;
  name: string;
  country: string;
  stateAssoc: string;
  dob: string;
  age: number; // Age in 2027
  role: PlayerRole;
  battingStyle: 'RHB' | 'LHB';
  bowlingStyle: string;
  testCaps: number;
  odiCaps: number;
  t20Caps: number;
  iplCaps: number;
  previousTeams: string;
  team2024: string;
  cappedStatus: CappedStatus;
  basePriceLakh: number;
  isOverseas: boolean;
  isRetainedStar?: boolean;
}

export type TeamCode =
  | 'CSK'
  | 'MI'
  | 'RCB'
  | 'KKR'
  | 'SRH'
  | 'RR'
  | 'DC'
  | 'PBKS'
  | 'LSG'
  | 'GT';

export interface Franchise {
  code: TeamCode;
  name: string;
  shortName: string;
  city: string;
  primaryColor: string;
  secondaryColor: string;
  glowColor: string;
  titles: number;
  tagline: string;
}

export interface SoldRecord {
  playerId: number;
  teamCode: TeamCode;
  soldPriceLakh: number;
  soldAtOrder: number;
  bidderName: string;
  isRetained?: boolean;
}

export interface BidEntry {
  id: string;
  teamCode: TeamCode;
  memberName: string;
  amountLakh: number;
  timestamp: number;
}

export interface RoomConfig {
  initialPurseLakh: number; // default 12000 (120 Cr)
  maxSquadSize: number; // 25
  minSquadSize: number; // 18
  maxOverseas: number; // 8
  timerSeconds: number; // 0 = manual hammer only
  includeRetainedStars: boolean;
}

export interface RoomMember {
  id: string;
  name: string;
  teamCode: TeamCode | null; // null for Auction Creator / Host
  isCreator: boolean;
  connected: boolean;
  joinedAt: number;
}

export type PlayerStatus = 'upcoming' | 'sold' | 'unsold';

export type AuctionCategory =
  | 'MARQUEE'
  | 'CAPPED_BATTER'
  | 'UNCAPPED_BATTER'
  | 'CAPPED_BOWLER'
  | 'UNCAPPED_BOWLER'
  | 'CAPPED_ALLROUNDER'
  | 'UNCAPPED_ALLROUNDER'
  | 'CAPPED_WK'
  | 'UNCAPPED_WK';

export interface TeamState {
  code: TeamCode;
  purseRemainingLakh: number;
  baseRosterIds: number[];
  squadIds: number[];
  playingXiIds: number[];
  impactSubId: number | null;
  captainId: number | null;
}

export interface TradeRequest {
  id: string;
  fromTeam: TeamCode;
  toTeam: TeamCode;
  fromMemberName: string;
  offeredPlayerId: number;
  requestedPlayerId: number;
  createdAt: number;
}

export interface HammerResult {
  type: 'SOLD' | 'UNSOLD';
  playerId: number;
  teamCode?: TeamCode;
  memberName?: string;
  priceLakh?: number;
}

export type RoomPhase = 'lobby' | 'live' | 'finished';
export type LobbyStage = 'trade' | 'retain';

export interface PendingJoinRequest {
  id: string;
  name: string;
  teamCode: TeamCode;
  requestedAt: number;
}

export interface RoomSnapshot {
  roomCode: string;
  creatorId: string;
  phase: RoomPhase;
  lobbyStage: LobbyStage;
  config: RoomConfig;
  requireApproval: boolean;
  members: RoomMember[];
  pendingRequests: PendingJoinRequest[];
  tradeRequests: TradeRequest[];
  tradeReadyMemberIds: string[];
  readyMemberIds: string[];
  teams: Record<TeamCode, TeamState>;
  soldRecords: Record<number, SoldRecord>;
  unsoldIds: number[];
  customQueueIds: number[];
  currentPlayerId: number | null;
  currentBidLakh: number | null;
  currentBidderTeam: TeamCode | null;
  currentBidderName: string | null;
  bidHistory: BidEntry[];
  passedMemberIds: string[];
  timeLeft: number;
  isPaused: boolean;
  hammerResult: HammerResult | null;
}
