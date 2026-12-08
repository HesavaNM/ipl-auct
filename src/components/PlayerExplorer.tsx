import React, { useMemo, useState } from 'react';
import {
  Search,
  Gavel,
  Star,
  PlusCircle,
  CheckSquare,
  Square,
  RotateCcw,
  Trash2,
  Filter,
  Crown,
} from 'lucide-react';
import {
  AuctionCategory,
  Player,
  PlayerRole,
  PlayerStatus,
  SoldRecord,
} from '../types/auction';
import {
  AUCTION_CATEGORIES,
  formatPrice,
  getCountryFlag,
  getPlayerCategory,
} from '../utils/auctionEngine';
import { RoleBadge, TeamBadge } from './TeamBadge';

interface PlayerExplorerProps {
  players: Player[];
  isCreator: boolean;
  soldRecords: Record<number, SoldRecord>;
  unsoldIds: Set<number>;
  shortlistedIds: Set<number>;
  customQueueIds: number[];
  currentPlayerId: number | null;
  onAuctionNow: (playerId: number) => void;
  onQueuePlayers: (playerIds: number[]) => void;
  onQueueCategory: (category: AuctionCategory) => void;
  onClearQueue: () => void;
  onToggleShortlist: (playerId: number) => void;
  onReauctionUnsold: () => void;
}

export const PlayerExplorer: React.FC<PlayerExplorerProps> = ({
  players,
  isCreator,
  soldRecords,
  unsoldIds,
  shortlistedIds,
  customQueueIds,
  currentPlayerId,
  onAuctionNow,
  onQueuePlayers,
  onQueueCategory,
  onClearQueue,
  onToggleShortlist,
  onReauctionUnsold,
}) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | PlayerRole>('ALL');
  const [originFilter, setOriginFilter] = useState<'ALL' | 'INDIAN' | 'OVERSEAS'>('ALL');
  const [statusFilter, setStatusFilter] = useState<
    'ALL' | PlayerStatus | 'SHORTLISTED' | 'QUEUED'
  >('ALL');
  const [setFilter, setSetFilter] = useState<string>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | AuctionCategory>('ALL');
  const [basePriceFilter, setBasePriceFilter] = useState<string>('ALL');
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [page, setPage] = useState(1);
  const pageSize = 40;

  const uniqueSets = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of players) {
      if (!map.has(p.setCode)) map.set(p.setCode, p.setNo);
    }
    return Array.from(map.entries()).sort((a, b) => a[1] - b[1]);
  }, [players]);

  const queueSet = useMemo(() => new Set(customQueueIds), [customQueueIds]);

  const getPlayerStatus = (id: number): PlayerStatus => {
    if (soldRecords[id]) return 'sold';
    if (unsoldIds.has(id)) return 'unsold';
    return 'upcoming';
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return players.filter((p) => {
      if (roleFilter !== 'ALL' && p.role !== roleFilter) return false;
      if (originFilter === 'INDIAN' && p.isOverseas) return false;
      if (originFilter === 'OVERSEAS' && !p.isOverseas) return false;
      if (setFilter !== 'ALL' && p.setCode !== setFilter) return false;
      if (categoryFilter !== 'ALL' && getPlayerCategory(p) !== categoryFilter) return false;
      if (basePriceFilter !== 'ALL' && p.basePriceLakh !== Number(basePriceFilter))
        return false;

      const st = getPlayerStatus(p.id);
      if (statusFilter === 'SHORTLISTED' && !shortlistedIds.has(p.id)) return false;
      else if (statusFilter === 'QUEUED' && !queueSet.has(p.id)) return false;
      else if (
        statusFilter !== 'ALL' &&
        statusFilter !== 'SHORTLISTED' &&
        statusFilter !== 'QUEUED' &&
        st !== statusFilter
      )
        return false;

      if (q) {
        const hay = `${p.name} ${p.country} ${p.stateAssoc} ${p.team2024} ${p.previousTeams} ${p.setCode}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    players,
    search,
    roleFilter,
    originFilter,
    setFilter,
    categoryFilter,
    basePriceFilter,
    statusFilter,
    soldRecords,
    unsoldIds,
    shortlistedIds,
    queueSet,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const visibleRows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectAllVisibleAvailable = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const p of visibleRows) {
        if (!soldRecords[p.id]) next.add(p.id);
      }
      return next;
    });
  };

  const handleQueueSelected = () => {
    const ids = Array.from(selectedIds).filter((id) => !soldRecords[id]);
    if (ids.length > 0) {
      onQueuePlayers(ids);
      setSelectedIds(new Set());
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-display font-bold text-white uppercase tracking-wide flex items-center gap-2">
              <Filter className="w-5 h-5 text-sky-400" />
              Player Pool Explorer ({players.length} Players)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isCreator
                ? 'As Auction Creator, select players to queue them or click Auction Now to bring any player straight onto the podium.'
                : 'Browse all players, filter by role/set/price, and star your targets. The Auction Creator controls the podium order.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isCreator && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs">
                <Crown className="w-3.5 h-3.5 text-amber-400" />
                Creator Controls Podium Queue
              </span>
            )}
            {isCreator && unsoldIds.size > 0 && (
              <button
                onClick={onReauctionUnsold}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-xs font-semibold transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Re-Auction {unsoldIds.size} Unsold
              </button>
            )}
            {isCreator && customQueueIds.length > 0 && (
              <button
                onClick={onClearQueue}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-semibold transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Queue ({customQueueIds.length})
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, country, IPL team, set..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(e) => {
              setRoleFilter(e.target.value as 'ALL' | PlayerRole);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Roles</option>
            <option value="BATTER">Batters</option>
            <option value="WICKETKEEPER">Wicketkeepers</option>
            <option value="ALL-ROUNDER">All-Rounders</option>
            <option value="BOWLER">Bowlers</option>
          </select>

          <select
            value={originFilter}
            onChange={(e) => {
              setOriginFilter(e.target.value as 'ALL' | 'INDIAN' | 'OVERSEAS');
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Nationalities</option>
            <option value="INDIAN">Indian Only</option>
            <option value="OVERSEAS">Overseas Only</option>
          </select>

          <select
            value={setFilter}
            onChange={(e) => {
              setSetFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Sets ({uniqueSets.length})</option>
            {uniqueSets.map(([code, num]) => (
              <option key={code} value={code}>
                Set {num}: {code}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as typeof statusFilter);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-950/80 border border-slate-800 text-sm text-slate-200 focus:outline-none focus:border-amber-400"
          >
            <option value="ALL">All Statuses</option>
            <option value="upcoming">Upcoming</option>
            <option value="sold">Sold</option>
            <option value="unsold">Unsold</option>
            <option value="SHORTLISTED">★ My Shortlist ({shortlistedIds.size})</option>
            <option value="QUEUED">In Queue ({customQueueIds.length})</option>
          </select>
        </div>

        {/* Category Set Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] text-slate-400 mr-1">Category Set:</span>
          <button
            onClick={() => {
              setCategoryFilter('ALL');
              setPage(1);
            }}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
              categoryFilter === 'ALL'
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Categories
          </button>
          {AUCTION_CATEGORIES.map((c) => (
            <button
              key={c.id}
              onClick={() => {
                setCategoryFilter(c.id);
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                categoryFilter === c.id
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
          {isCreator && categoryFilter !== 'ALL' && (
            <button
              onClick={() => onQueueCategory(categoryFilter)}
              className="ml-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold cursor-pointer"
            >
              <Gavel className="w-3 h-3" />
              Auction This Category
            </button>
          )}
        </div>

        {/* Base Price Pills + Creator Queue Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-slate-400 mr-1">Base Price:</span>
            {['ALL', '200', '150', '125', '100', '75', '50', '40', '30'].map((bp) => (
              <button
                key={bp}
                onClick={() => {
                  setBasePriceFilter(bp);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                  basePriceFilter === bp
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {bp === 'ALL' ? 'All' : formatPrice(Number(bp))}
              </button>
            ))}
          </div>

          {isCreator && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={selectAllVisibleAvailable}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium border border-slate-700 cursor-pointer"
              >
                Select Page
              </button>
              {selectedIds.size > 0 && (
                <>
                  <button
                    onClick={() => setSelectedIds(new Set())}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    Clear ({selectedIds.size})
                  </button>
                  <button
                    onClick={handleQueueSelected}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5" />
                    Queue {selectedIds.size} Selected & Auction
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-slate-900/75 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/60 text-[11px] uppercase tracking-wider text-slate-400">
                {isCreator && <th className="py-3 px-3 w-10">Pick</th>}
                <th className="py-3 px-3">Player</th>
                <th className="py-3 px-3">Set</th>
                <th className="py-3 px-3">Role</th>
                <th className="py-3 px-3">Style & Caps</th>
                <th className="py-3 px-3">2024</th>
                <th className="py-3 px-3 text-right">Base Price</th>
                <th className="py-3 px-3">Status</th>
                {isCreator && <th className="py-3 px-3 text-right">Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {visibleRows.map((p) => {
                const sold = soldRecords[p.id];
                const isUnsold = unsoldIds.has(p.id);
                const isSelected = selectedIds.has(p.id);
                const isShortlisted = shortlistedIds.has(p.id);
                const isCurrent = currentPlayerId === p.id;
                const isQueued = queueSet.has(p.id);

                return (
                  <tr
                    key={p.id}
                    className={`transition ${
                      isCurrent
                        ? 'bg-amber-500/10'
                        : isSelected
                          ? 'bg-sky-500/10'
                          : 'hover:bg-slate-800/40'
                    }`}
                  >
                    {isCreator && (
                      <td className="py-2.5 px-3">
                        <button
                          disabled={!!sold}
                          onClick={() => toggleSelect(p.id)}
                          className="text-slate-400 hover:text-sky-400 disabled:opacity-25 cursor-pointer disabled:cursor-not-allowed"
                        >
                          {isSelected ? (
                            <CheckSquare className="w-4 h-4 text-sky-400" />
                          ) : (
                            <Square className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    )}
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <button
                          onClick={() => onToggleShortlist(p.id)}
                          className="text-slate-500 hover:text-amber-400 cursor-pointer shrink-0"
                        >
                          <Star
                            className={`w-3.5 h-3.5 ${
                              isShortlisted ? 'fill-amber-400 text-amber-400' : ''
                            }`}
                          />
                        </button>
                        <div>
                          <div className="font-semibold text-slate-100 flex items-center gap-1.5">
                            <span>{getCountryFlag(p.country)}</span>
                            <span>{p.name}</span>
                            {p.isRetainedStar && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-500/30">
                                STAR
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-400">
                            #{p.id} • {p.country}
                            {p.stateAssoc ? ` (${p.stateAssoc})` : ''} • Age {p.age} •{' '}
                            {p.cappedStatus}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 text-xs font-mono">
                        {p.setCode}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <RoleBadge role={p.role} />
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-300">
                      <div>
                        {p.battingStyle}
                        {p.bowlingStyle ? ` • ${p.bowlingStyle}` : ''}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        IPL: {p.iplCaps} • T20I: {p.t20Caps} • ODI: {p.odiCaps}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-xs text-slate-300">
                      {p.team2024 || '—'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-bold tabular-nums text-amber-300">
                      {formatPrice(p.basePriceLakh)}
                    </td>
                    <td className="py-2.5 px-3">
                      {sold ? (
                        <div className="flex items-center gap-1.5">
                          <TeamBadge code={sold.teamCode} size="xs" />
                          <span
                            className={`text-xs font-bold tabular-nums ${
                              sold.isRetained ? 'text-violet-300' : 'text-emerald-400'
                            }`}
                          >
                            {sold.isRetained ? 'RETAINED' : formatPrice(sold.soldPriceLakh)}
                          </span>
                        </div>
                      ) : isCurrent ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-400 text-slate-950">
                          ON PODIUM
                        </span>
                      ) : isQueued ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-sky-500/20 text-sky-300 border border-sky-500/35">
                          QUEUED
                        </span>
                      ) : isUnsold ? (
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          UNSOLD
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">Upcoming</span>
                      )}
                    </td>
                    {isCreator && (
                      <td className="py-2.5 px-3 text-right">
                        {!sold && !isCurrent && (
                          <button
                            onClick={() => onAuctionNow(p.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500 text-amber-300 hover:text-slate-950 border border-amber-500/40 text-xs font-bold transition cursor-pointer"
                          >
                            <Gavel className="w-3 h-3" />
                            Auction Now
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                );
              })}
              {visibleRows.length === 0 && (
                <tr>
                  <td
                    colSpan={isCreator ? 9 : 7}
                    className="py-10 text-center text-slate-400 text-sm"
                  >
                    No players match your current filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800 bg-slate-950/50 text-xs text-slate-400">
          <span>
            Showing {(safePage - 1) * pageSize + (visibleRows.length ? 1 : 0)}–
            {(safePage - 1) * pageSize + visibleRows.length} of {filtered.length} players
          </span>
          <div className="flex items-center gap-1.5">
            <button
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              Prev
            </button>
            <span className="px-2 tabular-nums">
              Page {safePage} / {totalPages}
            </span>
            <button
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
