import { AuctionCategory, Player, RoomConfig, TeamState } from '../types/auction';

export const AUCTION_CATEGORIES: { id: AuctionCategory; label: string }[] = [
  { id: 'MARQUEE', label: 'Marquee (M1/M2)' },
  { id: 'CAPPED_BATTER', label: 'Capped Batters' },
  { id: 'UNCAPPED_BATTER', label: 'Uncapped Batters' },
  { id: 'CAPPED_BOWLER', label: 'Capped Bowlers' },
  { id: 'UNCAPPED_BOWLER', label: 'Uncapped Bowlers' },
  { id: 'CAPPED_ALLROUNDER', label: 'Capped All-Rounders' },
  { id: 'UNCAPPED_ALLROUNDER', label: 'Uncapped All-Rounders' },
  { id: 'CAPPED_WK', label: 'Capped Wicketkeepers' },
  { id: 'UNCAPPED_WK', label: 'Uncapped Wicketkeepers' },
];

export function getPlayerCategory(p: Player): AuctionCategory {
  if (p.setCode === 'M1' || p.setCode === 'M2') return 'MARQUEE';
  const capped = p.cappedStatus === 'Capped';
  if (p.role === 'BATTER') return capped ? 'CAPPED_BATTER' : 'UNCAPPED_BATTER';
  if (p.role === 'BOWLER') return capped ? 'CAPPED_BOWLER' : 'UNCAPPED_BOWLER';
  if (p.role === 'ALL-ROUNDER') return capped ? 'CAPPED_ALLROUNDER' : 'UNCAPPED_ALLROUNDER';
  return capped ? 'CAPPED_WK' : 'UNCAPPED_WK';
}

export function formatPrice(lakh: number): string {
  if (lakh >= 100) {
    return `₹${(lakh / 100).toFixed(2)} Cr`;
  }
  return `₹${lakh} L`;
}

export function formatPriceShort(lakh: number): string {
  if (lakh >= 100) {
    const cr = lakh / 100;
    return `₹${Number.isInteger(cr) ? cr.toFixed(0) : cr.toFixed(2).replace(/0$/, '')} Cr`;
  }
  return `₹${lakh}L`;
}

export function getNextBidStep(currentLakh: number): number {
  if (currentLakh < 100) return 5;
  if (currentLakh < 200) return 10;
  if (currentLakh < 500) return 20;
  return 25;
}

export function getNextBidAmount(
  currentBidLakh: number | null,
  basePriceLakh: number
): number {
  if (currentBidLakh === null) {
    return basePriceLakh;
  }
  return currentBidLakh + getNextBidStep(currentBidLakh);
}

export function getCountryFlag(country: string): string {
  const flags: Record<string, string> = {
    India: '🇮🇳',
    England: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    Australia: '🇦🇺',
    'South Africa': '🇿🇦',
    'New Zealand': '🇳🇿',
    'West Indies': '🌴',
    Afghanistan: '🇦🇫',
    'Sri Lanka': '🇱🇰',
    Bangladesh: '🇧🇩',
    Ireland: '🇮🇪',
    Zimbabwe: '🇿🇼',
    USA: '🇺🇸',
    Scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
  };
  return flags[country] || '🏏';
}

export function getOverseasCount(
  squadIds: number[],
  playersMap: Map<number, Player>
): number {
  let count = 0;
  for (const id of squadIds) {
    if (playersMap.get(id)?.isOverseas) count++;
  }
  return count;
}

export function getMaxAllowedBid(
  team: TeamState,
  config: RoomConfig
): number {
  const slotsNeededAfterThis = Math.max(
    0,
    config.minSquadSize - (team.squadIds.length + 1)
  );
  const reserveNeeded = slotsNeededAfterThis * 30; // ₹30L min reserve price per required slot
  return Math.max(0, team.purseRemainingLakh - reserveNeeded);
}

export function canTeamBid(
  team: TeamState,
  player: Player,
  bidAmountLakh: number,
  config: RoomConfig,
  playersMap: Map<number, Player>
): { allowed: boolean; reason?: string } {
  if (team.squadIds.length >= config.maxSquadSize) {
    return {
      allowed: false,
      reason: `Squad full (${config.maxSquadSize}/${config.maxSquadSize})`,
    };
  }
  if (player.isOverseas) {
    const overseasCount = getOverseasCount(team.squadIds, playersMap);
    if (overseasCount >= config.maxOverseas) {
      return {
        allowed: false,
        reason: `Overseas limit (${config.maxOverseas}/${config.maxOverseas}) reached`,
      };
    }
  }
  if (bidAmountLakh > team.purseRemainingLakh) {
    return { allowed: false, reason: 'Insufficient purse remaining' };
  }
  const maxAllowed = getMaxAllowedBid(team, config);
  if (bidAmountLakh > maxAllowed) {
    return {
      allowed: false,
      reason: `Must reserve ₹30L/slot for ${config.minSquadSize}-player min squad (Max bid: ${formatPrice(maxAllowed)})`,
    };
  }
  return { allowed: true };
}
