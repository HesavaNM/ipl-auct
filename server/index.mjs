import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const TEAM_CODES = ['CSK', 'MI', 'RCB', 'KKR', 'SRH', 'RR', 'DC', 'PBKS', 'LSG', 'GT'];

const basePlayers = JSON.parse(
  fs.readFileSync(path.join(ROOT_DIR, 'src/data/players574.json'), 'utf-8')
);

// Mirror retained stars metadata for server-side validation when includeRetainedStars is enabled
const RETAINED_STARS_META = [
  { id: 1001, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'RCB', basePriceLakh: 200, isOverseas: false },
  { id: 1002, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'MI', basePriceLakh: 200, isOverseas: false },
  { id: 1003, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'MI', basePriceLakh: 200, isOverseas: false },
  { id: 1004, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'MI', basePriceLakh: 200, isOverseas: false },
  { id: 1005, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'MI', basePriceLakh: 200, isOverseas: false },
  { id: 1006, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'MI', basePriceLakh: 200, isOverseas: false },
  { id: 1007, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Uncapped', team2024: 'CSK', basePriceLakh: 200, isOverseas: false },
  { id: 1008, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'CSK', basePriceLakh: 200, isOverseas: false },
  { id: 1009, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'CSK', basePriceLakh: 200, isOverseas: false },
  { id: 1010, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'CSK', basePriceLakh: 200, isOverseas: false },
  { id: 1011, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'CSK', basePriceLakh: 200, isOverseas: true },
  { id: 1012, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'RCB', basePriceLakh: 200, isOverseas: false },
  { id: 1013, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Uncapped', team2024: 'RCB', basePriceLakh: 50, isOverseas: false },
  { id: 1014, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 200, isOverseas: true },
  { id: 1015, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 200, isOverseas: true },
  { id: 1016, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 200, isOverseas: false },
  { id: 1017, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 200, isOverseas: false },
  { id: 1018, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 200, isOverseas: false },
  { id: 1019, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'KKR', basePriceLakh: 100, isOverseas: false },
  { id: 1020, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'SRH', basePriceLakh: 200, isOverseas: true },
  { id: 1021, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'SRH', basePriceLakh: 200, isOverseas: true },
  { id: 1022, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'SRH', basePriceLakh: 200, isOverseas: false },
  { id: 1023, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Capped', team2024: 'SRH', basePriceLakh: 200, isOverseas: true },
  { id: 1024, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'SRH', basePriceLakh: 150, isOverseas: false },
  { id: 1025, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Capped', team2024: 'RR', basePriceLakh: 200, isOverseas: false },
  { id: 1026, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'RR', basePriceLakh: 200, isOverseas: false },
  { id: 1027, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'RR', basePriceLakh: 200, isOverseas: false },
  { id: 1028, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Capped', team2024: 'RR', basePriceLakh: 150, isOverseas: false },
  { id: 1029, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'RR', basePriceLakh: 200, isOverseas: true },
  { id: 1030, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Uncapped', team2024: 'RR', basePriceLakh: 50, isOverseas: false },
  { id: 1031, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Capped', team2024: 'DC', basePriceLakh: 200, isOverseas: false },
  { id: 1032, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'DC', basePriceLakh: 200, isOverseas: false },
  { id: 1033, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'DC', basePriceLakh: 200, isOverseas: true },
  { id: 1034, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Uncapped', team2024: 'DC', basePriceLakh: 50, isOverseas: false },
  { id: 1035, setCode: 'RET', role: 'BATTER', cappedStatus: 'Uncapped', team2024: 'PBKS', basePriceLakh: 50, isOverseas: false },
  { id: 1036, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Uncapped', team2024: 'PBKS', basePriceLakh: 50, isOverseas: false },
  { id: 1037, setCode: 'RET', role: 'WICKETKEEPER', cappedStatus: 'Capped', team2024: 'LSG', basePriceLakh: 200, isOverseas: true },
  { id: 1038, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'LSG', basePriceLakh: 200, isOverseas: false },
  { id: 1039, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'LSG', basePriceLakh: 150, isOverseas: false },
  { id: 1040, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Uncapped', team2024: 'LSG', basePriceLakh: 50, isOverseas: false },
  { id: 1041, setCode: 'RET', role: 'BATTER', cappedStatus: 'Uncapped', team2024: 'LSG', basePriceLakh: 50, isOverseas: false },
  { id: 1042, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'GT', basePriceLakh: 200, isOverseas: false },
  { id: 1043, setCode: 'RET', role: 'BOWLER', cappedStatus: 'Capped', team2024: 'GT', basePriceLakh: 200, isOverseas: true },
  { id: 1044, setCode: 'RET', role: 'BATTER', cappedStatus: 'Capped', team2024: 'GT', basePriceLakh: 200, isOverseas: false },
  { id: 1045, setCode: 'RET', role: 'ALL-ROUNDER', cappedStatus: 'Uncapped', team2024: 'GT', basePriceLakh: 50, isOverseas: false },
  { id: 1046, setCode: 'RET', role: 'BATTER', cappedStatus: 'Uncapped', team2024: 'GT', basePriceLakh: 50, isOverseas: false },
];

const playersById = new Map();
for (const p of basePlayers) playersById.set(p.id, p);
for (const p of RETAINED_STARS_META) playersById.set(p.id, p);

function getPlayerCategory(p) {
  if (p.setCode === 'M1' || p.setCode === 'M2') return 'MARQUEE';
  const capped = p.cappedStatus === 'Capped';
  if (p.role === 'BATTER') return capped ? 'CAPPED_BATTER' : 'UNCAPPED_BATTER';
  if (p.role === 'BOWLER') return capped ? 'CAPPED_BOWLER' : 'UNCAPPED_BOWLER';
  if (p.role === 'ALL-ROUNDER') return capped ? 'CAPPED_ALLROUNDER' : 'UNCAPPED_ALLROUNDER';
  return capped ? 'CAPPED_WK' : 'UNCAPPED_WK';
}

function getRetentionCostLakh(p, currentRetainedCount) {
  if (p.cappedStatus !== 'Capped') return 400; // ₹4 Cr for Uncapped
  const slabs = [1800, 1400, 1100, 1800, 1400, 1100];
  return slabs[Math.min(currentRetainedCount, slabs.length - 1)];
}

function getOrderedPool() {
  // Always include both Retained Stars and the 574 Auction List; retained players are filtered out via soldRecords
  return [...RETAINED_STARS_META, ...basePlayers];
}

function getNextBidStep(currentLakh) {
  if (currentLakh < 100) return 5;
  if (currentLakh < 200) return 10;
  if (currentLakh < 500) return 20;
  return 25;
}

function getNextBidAmount(currentBidLakh, basePriceLakh) {
  if (currentBidLakh === null) return basePriceLakh;
  return currentBidLakh + getNextBidStep(currentBidLakh);
}

function getOverseasCount(squadIds) {
  let count = 0;
  for (const id of squadIds) {
    if (playersById.get(id)?.isOverseas) count++;
  }
  return count;
}

function canTeamBid(team, player, bidAmountLakh, config) {
  if (team.squadIds.length >= config.maxSquadSize) {
    return { allowed: false, reason: `Squad full (${config.maxSquadSize}/${config.maxSquadSize})` };
  }
  if (player.isOverseas && getOverseasCount(team.squadIds) >= config.maxOverseas) {
    return { allowed: false, reason: `Overseas limit (${config.maxOverseas}) reached` };
  }
  if (bidAmountLakh > team.purseRemainingLakh) {
    return { allowed: false, reason: 'Insufficient purse remaining' };
  }
  const slotsNeededAfterThis = Math.max(0, config.minSquadSize - (team.squadIds.length + 1));
  const maxAllowed = Math.max(0, team.purseRemainingLakh - slotsNeededAfterThis * 30);
  if (bidAmountLakh > maxAllowed) {
    return {
      allowed: false,
      reason: `Must reserve ₹30L/slot for ${config.minSquadSize}-player min squad`,
    };
  }
  return { allowed: true };
}

function createInitialTeams(initialPurseLakh) {
  const allCombined = [...RETAINED_STARS_META, ...basePlayers];
  const teams = {};
  for (const code of TEAM_CODES) {
    const rosterIds = allCombined
      .filter((p) => p.team2024 === code)
      .slice(0, 25)
      .map((p) => p.id);
    teams[code] = {
      code,
      purseRemainingLakh: initialPurseLakh,
      baseRosterIds: rosterIds,
      squadIds: [],
      playingXiIds: [],
      impactSubId: null,
      captainId: null,
    };
  }
  return teams;
}

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return rooms.has(code) ? generateRoomCode() : code;
}

function generateId() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

/** @type {Map<string, any>} */
const rooms = new Map();

function serializeRoom(room) {
  return {
    roomCode: room.roomCode,
    creatorId: room.creatorId,
    phase: room.phase,
    lobbyStage: room.lobbyStage,
    config: room.config,
    requireApproval: Boolean(room.requireApproval),
    members: room.members,
    pendingRequests: room.pendingRequests.map((r) => ({
      id: r.id,
      name: r.name,
      teamCode: r.teamCode,
      requestedAt: r.requestedAt,
    })),
    tradeRequests: room.tradeRequests,
    tradeReadyMemberIds: Array.from(room.tradeReadyMemberIds),
    readyMemberIds: Array.from(room.readyMemberIds),
    teams: room.teams,
    soldRecords: room.soldRecords,
    unsoldIds: Array.from(room.unsoldIds),
    customQueueIds: room.customQueueIds,
    currentPlayerId: room.currentPlayerId,
    currentBidLakh: room.currentBidLakh,
    currentBidderTeam: room.currentBidderTeam,
    currentBidderName: room.currentBidderName,
    bidHistory: room.bidHistory,
    passedMemberIds: Array.from(room.passedMemberIds),
    timeLeft: room.timeLeft,
    isPaused: room.isPaused,
    hammerResult: room.hammerResult,
  };
}

function broadcastRoom(room) {
  const payload = JSON.stringify({ type: 'ROOM_STATE', room: serializeRoom(room) });
  for (const client of room.clients) {
    if (client.readyState === 1) {
      client.send(payload);
    }
  }
}

function sendError(ws, message) {
  if (ws.readyState === 1) {
    ws.send(JSON.stringify({ type: 'ERROR', message }));
  }
}

function loadPlayerToRoom(room, playerId) {
  room.currentPlayerId = playerId;
  room.currentBidLakh = null;
  room.currentBidderTeam = null;
  room.currentBidderName = null;
  room.bidHistory = [];
  room.passedMemberIds = new Set();
  room.timeLeft = room.config.timerSeconds;
  room.isPaused = false;
  room.hammerResult = null;
  room.hammerTimestamp = null;
}

function pickNextPlayerId(room, excludeId) {
  while (room.customQueueIds.length > 0) {
    const candidate = room.customQueueIds.shift();
    if (!room.soldRecords[candidate] && candidate !== excludeId) {
      return candidate;
    }
  }
  const pool = getOrderedPool();
  for (const p of pool) {
    if (!room.soldRecords[p.id] && !room.unsoldIds.has(p.id) && p.id !== excludeId) {
      return p.id;
    }
  }
  return null;
}

function finalizeHammer(room) {
  if (!room.currentPlayerId || room.hammerResult) return;
  const player = playersById.get(room.currentPlayerId);
  if (!player) return;

  if (room.currentBidderTeam && room.currentBidLakh !== null) {
    room.soldOrderCounter += 1;
    room.soldRecords[player.id] = {
      playerId: player.id,
      teamCode: room.currentBidderTeam,
      soldPriceLakh: room.currentBidLakh,
      soldAtOrder: room.soldOrderCounter,
      bidderName: room.currentBidderName || room.currentBidderTeam,
    };

    const team = room.teams[room.currentBidderTeam];
    team.purseRemainingLakh -= room.currentBidLakh;
    team.squadIds.push(player.id);
    if (team.playingXiIds.length < 11) {
      const xiOs = getOverseasCount(team.playingXiIds);
      if (!player.isOverseas || xiOs < 4) {
        team.playingXiIds.push(player.id);
      }
    }
    room.unsoldIds.delete(player.id);
    room.hammerResult = {
      type: 'SOLD',
      playerId: player.id,
      teamCode: room.currentBidderTeam,
      memberName: room.currentBidderName,
      priceLakh: room.currentBidLakh,
    };
  } else {
    room.unsoldIds.add(player.id);
    room.hammerResult = {
      type: 'UNSOLD',
      playerId: player.id,
    };
  }
  room.hammerTimestamp = Date.now();
  broadcastRoom(room);
}

// Authoritative 1s server timer for live auctions
setInterval(() => {
  const now = Date.now();
  for (const room of rooms.values()) {
    if (room.phase !== 'live') continue;

    if (room.hammerResult) {
      // Auto-advance 2.8 seconds after SOLD/UNSOLD stamp
      if (room.hammerTimestamp && now - room.hammerTimestamp >= 2800) {
        const nextId = pickNextPlayerId(room, room.currentPlayerId);
        loadPlayerToRoom(room, nextId);
        broadcastRoom(room);
      }
      continue;
    }

    if (room.currentPlayerId && !room.isPaused && room.config.timerSeconds > 0) {
      if (room.timeLeft > 1) {
        room.timeLeft -= 1;
        broadcastRoom(room);
      } else {
        room.timeLeft = 0;
        finalizeHammer(room);
      }
    }
  }
}, 1000);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const cleanPath = url.pathname.replace(/^\/ipl-auc(?=\/|$)/, '') || '/';

  if (cleanPath === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, rooms: rooms.size }));
    return;
  }

  if (cleanPath === '/api/network-info') {
    const nets = os.networkInterfaces();
    const ips = [];
    for (const iface of Object.values(nets)) {
      if (!iface) continue;
      for (const addr of iface) {
        if (addr.family === 'IPv4' && !addr.internal) {
          ips.push(addr.address);
        }
      }
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ips }));
    return;
  }

  const roomMatch = cleanPath.match(/^\/api\/rooms\/([A-Za-z0-9]+)$/);
  if (roomMatch) {
    const code = roomMatch[1].toUpperCase();
    const room = rooms.get(code);
    if (!room) {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ exists: false }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        exists: true,
        roomCode: room.roomCode,
        phase: room.phase,
        config: room.config,
        members: room.members.map((m) => ({
          name: m.name,
          teamCode: m.teamCode,
          isCreator: m.isCreator,
          connected: m.connected,
        })),
        takenTeams: room.members.map((m) => m.teamCode),
      })
    );
    return;
  }

  // Serve built static assets if present
  if (fs.existsSync(DIST_DIR)) {
    let filePath = path.join(DIST_DIR, cleanPath === '/' ? 'index.html' : cleanPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(DIST_DIR, 'index.html');
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

const wss = new WebSocketServer({ server, path: '/ws' });

wss.on('connection', (ws) => {
  let boundRoomCode = null;
  let boundMemberId = null;

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      sendError(ws, 'Invalid message format');
      return;
    }

    const { type } = msg;

    if (type === 'CREATE_ROOM') {
      const memberName = String(msg.memberName || '').trim().slice(0, 30);
      if (!memberName) return sendError(ws, 'Please enter your name.');

      const rawCfg = msg.config || {};
      const config = {
        initialPurseLakh: Number(rawCfg.initialPurseLakh) || 12000,
        maxSquadSize: 25,
        minSquadSize: Number(rawCfg.minSquadSize) || 18,
        maxOverseas: 8,
        timerSeconds: Math.max(0, Number(rawCfg.timerSeconds ?? 15)),
        includeRetainedStars: Boolean(rawCfg.includeRetainedStars),
      };

      const roomCode = generateRoomCode();
      const creatorId = generateId();
      const creatorMember = {
        id: creatorId,
        name: memberName,
        teamCode: null, // Creator is Auctioneer / Host only
        isCreator: true,
        connected: true,
        joinedAt: Date.now(),
      };

      const room = {
        roomCode,
        creatorId,
        phase: 'lobby',
        lobbyStage: 'trade',
        config,
        requireApproval: Boolean(msg.requireApproval),
        members: [creatorMember],
        pendingRequests: [],
        tradeRequests: [],
        tradeReadyMemberIds: new Set(),
        readyMemberIds: new Set(),
        teams: createInitialTeams(config.initialPurseLakh),
        soldRecords: {},
        unsoldIds: new Set(),
        customQueueIds: [],
        currentPlayerId: null,
        currentBidLakh: null,
        currentBidderTeam: null,
        currentBidderName: null,
        bidHistory: [],
        passedMemberIds: new Set(),
        timeLeft: config.timerSeconds,
        isPaused: false,
        hammerResult: null,
        hammerTimestamp: null,
        soldOrderCounter: 0,
        clients: new Set([ws]),
      };

      rooms.set(roomCode, room);
      boundRoomCode = roomCode;
      boundMemberId = creatorId;

      ws.send(JSON.stringify({ type: 'JOINED', room: serializeRoom(room), memberId: creatorId }));
      return;
    }

    if (type === 'JOIN_ROOM') {
      const roomCode = String(msg.roomCode || '').trim().toUpperCase();
      const room = rooms.get(roomCode);
      if (!room) return sendError(ws, `Room "${roomCode}" not found. Check the room code.`);

      // Reconnect flow if memberId matches
      if (msg.memberId) {
        const existing = room.members.find((m) => m.id === msg.memberId);
        if (existing) {
          existing.connected = true;
          room.clients.add(ws);
          boundRoomCode = room.roomCode;
          boundMemberId = existing.id;
          ws.send(
            JSON.stringify({ type: 'JOINED', room: serializeRoom(room), memberId: existing.id })
          );
          broadcastRoom(room);
          return;
        }
      }

      const memberName = String(msg.memberName || '').trim().slice(0, 30);
      const teamCode = String(msg.teamCode || '').toUpperCase();
      if (!memberName) return sendError(ws, 'Please enter your name.');
      if (!TEAM_CODES.includes(teamCode)) return sendError(ws, 'Please select an IPL team.');

      const alreadyTaken = room.members.find((m) => m.teamCode === teamCode);
      if (alreadyTaken) {
        return sendError(ws, `${teamCode} is already selected by ${alreadyTaken.name}. Choose another team.`);
      }

      const nameTaken = room.members.find(
        (m) => m.name.toLowerCase() === memberName.toLowerCase()
      );
      if (nameTaken) {
        return sendError(ws, `Name "${memberName}" is already in this room.`);
      }

      if (room.requireApproval) {
        const reqId = generateId();
        room.pendingRequests.push({
          id: reqId,
          name: memberName,
          teamCode,
          requestedAt: Date.now(),
          ws,
        });
        ws.send(JSON.stringify({ type: 'PENDING_APPROVAL', roomCode: room.roomCode, teamCode, memberName }));
        broadcastRoom(room);
        return;
      }

      const memberId = generateId();
      room.members.push({
        id: memberId,
        name: memberName,
        teamCode,
        isCreator: false,
        connected: true,
        joinedAt: Date.now(),
      });
      room.clients.add(ws);
      boundRoomCode = room.roomCode;
      boundMemberId = memberId;

      ws.send(JSON.stringify({ type: 'JOINED', room: serializeRoom(room), memberId }));
      broadcastRoom(room);
      return;
    }

    if (!boundRoomCode || !boundMemberId) {
      return sendError(ws, 'Not connected to a room.');
    }
    const room = rooms.get(boundRoomCode);
    if (!room) return sendError(ws, 'Room no longer exists.');
    const member = room.members.find((m) => m.id === boundMemberId);
    if (!member) return sendError(ws, 'Member not found in room.');

    const isCreator = member.id === room.creatorId;

    if (type === 'ADMIT_MEMBER') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can admit members.');
      const reqId = String(msg.requestId || '');
      const idx = room.pendingRequests.findIndex((r) => r.id === reqId);
      if (idx === -1) return;
      const [req] = room.pendingRequests.splice(idx, 1);

      const taken = room.members.find((m) => m.teamCode === req.teamCode);
      if (taken) {
        sendError(req.ws, `${req.teamCode} was claimed by ${taken.name}. Please pick another team.`);
        broadcastRoom(room);
        return;
      }

      const memberId = generateId();
      room.members.push({
        id: memberId,
        name: req.name,
        teamCode: req.teamCode,
        isCreator: false,
        connected: req.ws.readyState === 1,
        joinedAt: Date.now(),
      });
      if (req.ws.readyState === 1) {
        room.clients.add(req.ws);
        req.ws.send(JSON.stringify({ type: 'JOINED', room: serializeRoom(room), memberId }));
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'REJECT_MEMBER') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can reject members.');
      const reqId = String(msg.requestId || '');
      const idx = room.pendingRequests.findIndex((r) => r.id === reqId);
      if (idx === -1) return;
      const [req] = room.pendingRequests.splice(idx, 1);
      sendError(req.ws, 'The Auction Creator declined your join request.');
      broadcastRoom(room);
      return;
    }

    if (type === 'SELECT_TEAM') {
      if (room.phase !== 'lobby') {
        return sendError(ws, 'Teams can only be changed in the lobby before auction starts.');
      }
      const teamCode = msg.teamCode ? String(msg.teamCode).toUpperCase() : null;
      if (teamCode === null) {
        if (!isCreator) return sendError(ws, 'Only the Host can step down to Host-only mode.');
        member.teamCode = null;
        room.tradeReadyMemberIds.delete(member.id);
        room.readyMemberIds.delete(member.id);
        broadcastRoom(room);
        return;
      }
      if (!TEAM_CODES.includes(teamCode)) return sendError(ws, 'Invalid team code.');
      const taken = room.members.find((m) => m.teamCode === teamCode && m.id !== member.id);
      if (taken) return sendError(ws, `${teamCode} is already taken by ${taken.name}.`);
      member.teamCode = teamCode;
      room.tradeReadyMemberIds.delete(member.id);
      room.readyMemberIds.delete(member.id);
      broadcastRoom(room);
      return;
    }

    if (type === 'READY_FOR_RETAIN') {
      if (room.phase !== 'lobby' || room.lobbyStage !== 'trade') return;
      if (!member.teamCode) return sendError(ws, 'Claim a team first.');
      if (room.tradeReadyMemberIds.has(member.id)) {
        room.tradeReadyMemberIds.delete(member.id);
      } else {
        room.tradeReadyMemberIds.add(member.id);
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'ADVANCE_TO_RETAIN') {
      if (!isCreator) return sendError(ws, 'Only the Admin can admit teams to the Retain Page.');
      if (room.phase !== 'lobby' || room.lobbyStage !== 'trade') return;
      const teamMembers = room.members.filter((m) => m.teamCode !== null);
      if (teamMembers.length === 0) {
        return sendError(ws, 'At least one team manager must join first.');
      }
      const notReady = teamMembers.filter((m) => !room.tradeReadyMemberIds.has(m.id));
      if (notReady.length > 0) {
        return sendError(
          ws,
          `Waiting for players to finish trading: ${notReady.map((m) => `${m.name} (${m.teamCode})`).join(', ')}`
        );
      }
      room.lobbyStage = 'retain';
      room.tradeRequests = [];
      broadcastRoom(room);
      return;
    }

    if (type === 'SEND_TRADE_REQUEST') {
      if (room.phase !== 'lobby' || room.lobbyStage !== 'trade') {
        return sendError(ws, 'Trade window has closed. Moving to retention.');
      }
      if (!member.teamCode) return sendError(ws, 'Join a team first to trade players.');
      const toTeam = String(msg.toTeam || '').toUpperCase();
      const offeredPlayerId = Number(msg.offeredPlayerId);
      const requestedPlayerId = Number(msg.requestedPlayerId);

      if (!TEAM_CODES.includes(toTeam) || toTeam === member.teamCode) {
        return sendError(ws, 'Select another valid team to trade with.');
      }
      const targetMgr = room.members.find((m) => m.teamCode === toTeam);
      if (!targetMgr) {
        return sendError(ws, `${toTeam} does not have a manager in the room yet.`);
      }

      const myTeam = room.teams[member.teamCode];
      const targetTeam = room.teams[toTeam];
      if (!myTeam.baseRosterIds.includes(offeredPlayerId)) {
        return sendError(ws, 'Offered player is not in your team roster.');
      }
      if (!targetTeam.baseRosterIds.includes(requestedPlayerId)) {
        return sendError(ws, 'Requested player is not in target team roster.');
      }
      if (room.soldRecords[offeredPlayerId] || room.soldRecords[requestedPlayerId]) {
        return sendError(ws, 'Cannot trade a player who is already retained. Unretain first.');
      }

      room.tradeRequests.push({
        id: generateId(),
        fromTeam: member.teamCode,
        toTeam,
        fromMemberName: member.name,
        offeredPlayerId,
        requestedPlayerId,
        createdAt: Date.now(),
      });
      broadcastRoom(room);
      return;
    }

    if (type === 'RESPOND_TRADE_REQUEST') {
      if (room.phase !== 'lobby' || room.lobbyStage !== 'trade') return sendError(ws, 'Trade window is closed.');
      if (!member.teamCode) return;
      const tradeId = String(msg.tradeId || '');
      const accept = Boolean(msg.accept);
      const idx = room.tradeRequests.findIndex((t) => t.id === tradeId);
      if (idx === -1) return;
      const trade = room.tradeRequests[idx];
      if (trade.toTeam !== member.teamCode && trade.fromTeam !== member.teamCode) {
        return sendError(ws, 'Not authorized for this trade.');
      }

      room.tradeRequests.splice(idx, 1);

      if (accept && trade.toTeam === member.teamCode) {
        const fromTeam = room.teams[trade.fromTeam];
        const toTeam = room.teams[trade.toTeam];
        if (
          fromTeam.baseRosterIds.includes(trade.offeredPlayerId) &&
          toTeam.baseRosterIds.includes(trade.requestedPlayerId) &&
          !room.soldRecords[trade.offeredPlayerId] &&
          !room.soldRecords[trade.requestedPlayerId]
        ) {
          fromTeam.baseRosterIds = fromTeam.baseRosterIds.filter(
            (id) => id !== trade.offeredPlayerId
          );
          fromTeam.baseRosterIds.push(trade.requestedPlayerId);

          toTeam.baseRosterIds = toTeam.baseRosterIds.filter(
            (id) => id !== trade.requestedPlayerId
          );
          toTeam.baseRosterIds.push(trade.offeredPlayerId);
        }
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'REQUEST_AUCTION') {
      if (room.phase !== 'lobby' || room.lobbyStage !== 'retain') {
        return sendError(ws, 'You can request auction once the Retain page opens.');
      }
      if (!member.teamCode) return sendError(ws, 'Claim a team first to request auction.');
      if (room.readyMemberIds.has(member.id)) {
        room.readyMemberIds.delete(member.id);
      } else {
        room.readyMemberIds.add(member.id);
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'START_AUCTION') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can start the auction.');
      if (room.lobbyStage !== 'retain') {
        return sendError(ws, 'Finish the Trade Window and Retain stage before starting the auction.');
      }
      const teamMembers = room.members.filter((m) => m.teamCode !== null);
      if (teamMembers.length === 0) {
        return sendError(ws, 'At least one team manager must join before starting the auction.');
      }
      const notReady = teamMembers.filter((m) => !room.readyMemberIds.has(m.id));
      if (notReady.length > 0) {
        return sendError(
          ws,
          `Waiting for Auction Request from: ${notReady.map((m) => `${m.name} (${m.teamCode})`).join(', ')}`
        );
      }

      room.tradeRequests = [];
      room.phase = 'live';
      const firstId = msg.openExplorerFirst ? null : pickNextPlayerId(room, null);
      if (firstId) {
        loadPlayerToRoom(room, firstId);
      } else {
        const pool = getOrderedPool();
        const firstUnretained = pool.find((p) => !room.soldRecords[p.id]);
        loadPlayerToRoom(room, firstUnretained?.id ?? null);
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'FINISH_AUCTION') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can finish the auction.');
      room.phase = 'finished';
      room.currentPlayerId = null;
      room.hammerResult = null;
      broadcastRoom(room);
      return;
    }

    if (type === 'TOGGLE_RETAIN') {
      if (room.phase !== 'lobby' || room.lobbyStage !== 'retain') {
        return sendError(ws, 'Retentions are open during the Retain page after trading ends.');
      }
      if (!member.teamCode) return sendError(ws, 'Only team managers can retain players.');
      const pid = Number(msg.playerId);
      const player = playersById.get(pid);
      if (!player) return;

      const team = room.teams[member.teamCode];
      if (!team.baseRosterIds.includes(pid)) {
        return sendError(ws, 'You can only retain players currently in your team roster.');
      }

      const alreadyIdx = team.squadIds.indexOf(pid);
      if (alreadyIdx !== -1) {
        const rec = room.soldRecords[pid];
        const refund = rec ? rec.soldPriceLakh : 0;
        team.squadIds.splice(alreadyIdx, 1);
        team.playingXiIds = team.playingXiIds.filter((id) => id !== pid);
        team.purseRemainingLakh += refund;
        delete room.soldRecords[pid];
      } else {
        if (team.squadIds.length >= 6) {
          return sendError(ws, 'You can retain a maximum of 6 players.');
        }
        if (room.soldRecords[pid]) {
          return sendError(ws, 'Player is already retained by another team.');
        }
        const cost = getRetentionCostLakh(player, team.squadIds.length);
        if (cost > team.purseRemainingLakh) {
          return sendError(ws, 'Insufficient purse for this retention.');
        }
        team.purseRemainingLakh -= cost;
        team.squadIds.push(pid);
        if (team.playingXiIds.length < 11) {
          const xiOs = getOverseasCount(team.playingXiIds);
          if (!player.isOverseas || xiOs < 4) team.playingXiIds.push(pid);
        }
        room.soldOrderCounter += 1;
        room.soldRecords[pid] = {
          playerId: pid,
          teamCode: member.teamCode,
          soldPriceLakh: cost,
          soldAtOrder: room.soldOrderCounter,
          bidderName: `${member.name} (Retained)`,
          isRetained: true,
        };
        // Remove any pending trade requests involving this retained player
        room.tradeRequests = room.tradeRequests.filter(
          (t) => t.offeredPlayerId !== pid && t.requestedPlayerId !== pid
        );
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'QUEUE_CATEGORY') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can launch category sets.');
      const cat = String(msg.category || '');
      const pool = getOrderedPool();
      const ids = pool
        .filter((p) => !room.soldRecords[p.id] && getPlayerCategory(p) === cat)
        .map((p) => p.id);
      if (ids.length === 0) return sendError(ws, 'No available players left in this category.');
      for (const id of ids) room.unsoldIds.delete(id);
      const [first, ...rest] = ids;
      room.customQueueIds = rest;
      loadPlayerToRoom(room, first);
      broadcastRoom(room);
      return;
    }

    if (type === 'PLACE_BID') {
      if (!member.teamCode) return sendError(ws, 'Auction Creator cannot place bids.');
      if (room.phase !== 'live' || !room.currentPlayerId || room.hammerResult) return;
      if (room.isPaused) return sendError(ws, 'Auction is currently paused by the creator.');
      const player = playersById.get(room.currentPlayerId);
      if (!player) return;

      if (room.currentBidderTeam === member.teamCode) {
        return sendError(ws, 'Your team already holds the highest bid.');
      }

      const amountLakh = Number(msg.amountLakh);
      const minNext = getNextBidAmount(room.currentBidLakh, player.basePriceLakh);
      if (!Number.isFinite(amountLakh) || amountLakh < minNext) {
        return sendError(ws, `Minimum next bid is ₹${minNext}L.`);
      }

      const teamState = room.teams[member.teamCode];
      const check = canTeamBid(teamState, player, amountLakh, room.config);
      if (!check.allowed) {
        return sendError(ws, check.reason || 'Bid not allowed.');
      }

      room.currentBidLakh = amountLakh;
      room.currentBidderTeam = member.teamCode;
      room.currentBidderName = member.name;
      room.passedMemberIds.delete(member.id);
      room.bidHistory.unshift({
        id: generateId(),
        teamCode: member.teamCode,
        memberName: member.name,
        amountLakh,
        timestamp: Date.now(),
      });
      if (room.bidHistory.length > 30) room.bidHistory.length = 30;
      if (room.config.timerSeconds > 0) {
        room.timeLeft = room.config.timerSeconds;
      }
      broadcastRoom(room);
      return;
    }

    if (type === 'PASS_PLAYER') {
      if (!member.teamCode) return;
      if (room.phase !== 'live' || !room.currentPlayerId || room.hammerResult) return;
      if (room.currentBidderTeam === member.teamCode) {
        return sendError(ws, 'You hold the highest bid and cannot pass.');
      }
      room.passedMemberIds.add(member.id);

      // If every other connected member has passed (leaving only highest bidder, or all passed on 0 bids)
      const activeMembers = room.members.filter((m) => m.connected);
      const remainingBidders = activeMembers.filter(
        (m) => m.teamCode !== room.currentBidderTeam && !room.passedMemberIds.has(m.id)
      );
      if (remainingBidders.length === 0) {
        finalizeHammer(room);
      } else {
        broadcastRoom(room);
      }
      return;
    }

    if (type === 'HAMMER_NOW') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can hammer the player.');
      finalizeHammer(room);
      return;
    }

    if (type === 'NEXT_PLAYER') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can advance players.');
      const nextId = pickNextPlayerId(room, room.currentPlayerId);
      loadPlayerToRoom(room, nextId);
      broadcastRoom(room);
      return;
    }

    if (type === 'TOGGLE_PAUSE') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can pause/resume.');
      room.isPaused = !room.isPaused;
      broadcastRoom(room);
      return;
    }

    if (type === 'AUCTION_PLAYER_NOW') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can select podium players.');
      const pid = Number(msg.playerId);
      if (room.soldRecords[pid] || !playersById.has(pid)) return;
      room.unsoldIds.delete(pid);
      room.customQueueIds = room.customQueueIds.filter((id) => id !== pid);
      loadPlayerToRoom(room, pid);
      broadcastRoom(room);
      return;
    }

    if (type === 'QUEUE_PLAYERS') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can queue players.');
      const ids = Array.isArray(msg.playerIds)
        ? msg.playerIds.map(Number).filter((id) => playersById.has(id) && !room.soldRecords[id])
        : [];
      if (ids.length === 0) return;

      for (const id of ids) room.unsoldIds.delete(id);
      const [first, ...rest] = ids;
      const existing = new Set(room.customQueueIds);
      for (const id of rest) {
        if (!existing.has(id)) {
          room.customQueueIds.push(id);
          existing.add(id);
        }
      }
      loadPlayerToRoom(room, first);
      broadcastRoom(room);
      return;
    }

    if (type === 'CLEAR_QUEUE') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can clear the queue.');
      room.customQueueIds = [];
      broadcastRoom(room);
      return;
    }

    if (type === 'REAUCTION_UNSOLD') {
      if (!isCreator) return sendError(ws, 'Only the Auction Creator can start accelerated round.');
      const ids = Array.from(room.unsoldIds);
      if (ids.length === 0) return;
      room.unsoldIds.clear();
      const [first, ...rest] = ids;
      room.customQueueIds = rest;
      loadPlayerToRoom(room, first);
      broadcastRoom(room);
      return;
    }

    if (type === 'UPDATE_LINEUP') {
      const team = room.teams[member.teamCode];
      if (!team) return;
      if (Array.isArray(msg.playingXiIds)) {
        const validIds = msg.playingXiIds
          .map(Number)
          .filter((id) => team.squadIds.includes(id))
          .slice(0, 11);
        if (getOverseasCount(validIds) <= 4) {
          team.playingXiIds = validIds;
        }
      }
      if (msg.impactSubId === null || team.squadIds.includes(Number(msg.impactSubId))) {
        team.impactSubId = msg.impactSubId === null ? null : Number(msg.impactSubId);
      }
      if (msg.captainId === null || team.squadIds.includes(Number(msg.captainId))) {
        team.captainId = msg.captainId === null ? null : Number(msg.captainId);
      }
      broadcastRoom(room);
      return;
    }
  });

  ws.on('close', () => {
    if (boundRoomCode && boundMemberId) {
      const room = rooms.get(boundRoomCode);
      if (room) {
        room.clients.delete(ws);
        const m = room.members.find((x) => x.id === boundMemberId);
        if (m) m.connected = false;
        broadcastRoom(room);
      }
    }
  });
});

const PORT = Number(process.env.PORT || 3001);
server.listen(PORT, '0.0.0.0', () => {
  console.log(`IPL 2027 Multiplayer Auction Server listening on http://0.0.0.0:${PORT}`);
});
